import {
  startAutocapture,
  type AutocaptureHandle,
  type CollectAutocaptureConfig,
} from "./autocapture/index.js";
import { Batcher } from "./batcher.js";
import { ConsentManager } from "./consent.js";
import { createId } from "./id.js";
import {
  getCachedMetadata,
  getDynamicMeta,
  type CollectMetadataConfig,
} from "./metadata.js";
import { PluginHost } from "./plugin.js";
import { EventQueue } from "./queue.js";
import { RetryScheduler } from "./retry-scheduler.js";
import { SessionManager } from "./session.js";
import type { EventStore, StorageAdapter } from "./storage/adapter.js";
import type {
  ConsentState,
  Enricher,
  EventProperties,
  LandscapeConfig,
  LandscapeEvent,
  PathRedactor,
  Plugin,
  PluginContext,
  Transport,
  Validator,
} from "./types.js";
import { VisitorManager } from "./visitor.js";

export interface PipelineDeps {
  transport: Transport;
  storage: StorageAdapter;
  eventStore: EventStore;
}

export class Pipeline {
  private visitor: VisitorManager;
  private session: SessionManager;
  private queue: EventQueue;
  private batcher: Batcher;
  private retry: RetryScheduler;
  private consent: ConsentManager;
  private plugins: PluginHost;
  private transport: Transport;
  private validator?: Validator;
  private enrichers: Enricher[];
  private collectMetadata: CollectMetadataConfig;
  private autocaptureConfig: CollectAutocaptureConfig;
  private captureElementText: boolean;
  private downloadExtensions?: string[];
  private debug: boolean;
  private presetCountry?: string;
  private redactPath?: PathRedactor;
  private userId?: string;
  private userTraits: EventProperties = {};
  private onError?: (error: unknown, source: string) => void;
  private started = false;
  private pluginContext?: PluginContext;
  private autocapture: AutocaptureHandle | undefined;

  constructor(config: LandscapeConfig & PipelineDeps) {
    this.transport = config.transport;
    this.validator = config.validator;
    this.enrichers = config.enrichers ?? [];
    this.onError = config.onError;
    this.collectMetadata = config.collectMetadata ?? true;
    this.autocaptureConfig = config.autocapture ?? true;
    this.captureElementText = config.captureElementText === true;
    this.downloadExtensions = config.downloadExtensions;
    this.debug = config.debug === true;
    this.presetCountry = config.country;
    this.redactPath = config.redactPath;

    this.visitor = new VisitorManager(config.storage);
    this.session = new SessionManager(
      config.storage,
      config.sessionTimeoutMs ?? 30 * 60 * 1000,
      config.maxSessionMs ?? 24 * 60 * 60 * 1000,
    );
    this.consent = new ConsentManager(config.storage, config.defaultConsent ?? true);
    this.queue = new EventQueue(
      config.eventStore,
      config.maxQueueSize ?? 200,
      config.maxEventAgeMs ?? 7 * 24 * 60 * 60 * 1000,
    );
    this.plugins = new PluginHost(config.pluginCircuitBreakerThreshold ?? 3, this.onError);
    if (config.plugins) this.plugins.registerMany(config.plugins);

    this.batcher = new Batcher(
      config.batchSize ?? 10,
      config.flushIntervalMs ?? 5000,
      (batch) => this.sendBatch(batch),
      this.onError,
    );

    this.retry = new RetryScheduler(
      () => this.uploadPending(),
      config.retryBaseMs ?? 1000,
      config.retryMaxMs ?? 60_000,
      this.onError,
    );
  }

  async start(): Promise<void> {
    if (this.started) return;
    this.started = true;
    this.batcher.start();
    this.retry.start();
    this.pluginContext = {
      track: (name, properties) => this.emit(name, properties ?? {}),
      getConsent: () => this.getConsent(),
    };
    this.plugins.onInit(this.pluginContext);
    if (typeof window !== "undefined") {
      this.autocapture = startAutocapture(
        (name, properties) => this.emit(name, properties),
        this.autocaptureConfig,
        {
          captureElementText: this.captureElementText,
          downloadExtensions: this.downloadExtensions,
          redactPath: this.redactPath,
          debug: this.debug,
        },
      );
    }
    await this.uploadPending();
  }

  stop(): void {
    this.autocapture?.stop();
    this.autocapture = undefined;
    this.batcher.stop();
    this.retry.stop();
    this.started = false;
  }

  registerPlugin(plugin: Plugin): void {
    if (!this.plugins.register(plugin)) return;
    if (this.started && this.pluginContext) {
      this.plugins.initOne(plugin, this.pluginContext);
    }
  }

  getConsent(): ConsentState {
    return this.consent.getConsent();
  }

  setConsent(state: ConsentState): void {
    this.consent.setConsent(state);
    if (state.analytics) void this.uploadPending();
  }

  emit(name: string, properties: EventProperties = {}): LandscapeEvent | undefined {
    if (!this.consent.isAllowed()) return undefined;

    const visitor = this.visitor.getOrCreate();
    const session = this.session.touch(visitor.id);
    const flatMeta = this.flatMeta();

    let event: LandscapeEvent = {
      id: createId(),
      name,
      properties: {
        ...flatMeta,
        ...properties,
      },
      timestamp: Date.now(),
      sessionId: session.id,
      visitorId: visitor.id,
      ...(this.userId ? { userId: this.userId } : {}),
    };

    if (this.validator && !name.startsWith("$")) {
      const result = this.validator.parse({ name, properties });
      if (!result.success) {
        this.onError?.(result.error ?? new Error("validation failed"), "pipeline.validate");
        return undefined;
      }
      if (result.data && typeof result.data === "object") {
        const data = result.data as { properties?: EventProperties; schemaVersion?: string };
        if (data.properties) {
          event.properties = { ...flatMeta, ...data.properties };
        }
        if (data.schemaVersion) event.schemaVersion = data.schemaVersion;
      }
    }

    for (const enricher of this.enrichers) {
      try {
        event = enricher(event);
      } catch (error) {
        this.onError?.(error, "pipeline.enrich");
      }
    }

    const before = this.plugins.onBeforeTrack(event);
    if (!before) return undefined;
    event = before;

    this.batcher.push(event);
    this.plugins.onAfterTrack(event);
    return event;
  }

  identify(userId: string, traits: EventProperties = {}): void {
    if (!this.consent.isAllowed()) return;
    this.userId = userId;
    this.userTraits = { ...this.userTraits, ...traits };
    this.emit("$identify", { userId, ...traits });
  }

  setUserProperties(traits: EventProperties): void {
    if (!this.consent.isAllowed()) return;
    this.userTraits = { ...this.userTraits, ...traits };
    this.emit("$user_properties", traits);
  }

  page(properties: EventProperties = {}): void {
    if (!this.consent.isAllowed()) return;
    this.autocapture?.resetScroll();
    const url = typeof location !== "undefined" ? location.href : "";
    const path = typeof location !== "undefined" ? location.pathname : "";
    const title = typeof document !== "undefined" ? document.title : "";
    this.emit("$pageview", { url, path, title, ...properties });
  }

  async flush(): Promise<void> {
    await this.batcher.flush();
    try {
      await this.uploadPending();
    } catch {
      /* retry-scheduler owns recovery */
    }
  }

  async reset(): Promise<void> {
    this.userId = undefined;
    this.userTraits = {};
    this.session.reset();
    this.visitor.reset();
    await this.queue.clear();
    this.retry.reset();
  }

  private flatMeta(): EventProperties {
    return flattenMeta(
      getCachedMetadata(this.collectMetadata, this.presetCountry),
      getDynamicMeta(this.collectMetadata, this.redactPath),
    );
  }

  private async sendBatch(batch: LandscapeEvent[]): Promise<void> {
    this.plugins.onFlush(batch);
    // Persist first so unload/crash does not lose the batch (PRD §7.7).
    await this.queue.enqueue(batch);
    try {
      await this.transport.send(batch);
      await this.queue.confirm(batch.map((e) => e.id));
      this.retry.reset();
    } catch (error) {
      // Leave events in EventStore; retry-scheduler will drain later.
      // Do not rethrow — batcher must not re-buffer already-persisted events.
      this.plugins.notifyError(error, "pipeline.send");
      this.onError?.(error, "pipeline.send");
      this.retry.schedule();
    }
  }

  private async uploadPending(): Promise<void> {
    if (!this.consent.isAllowed()) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      this.retry.schedule();
      return;
    }

    const batch = await this.queue.drain();
    if (batch.length === 0) return;

    try {
      this.plugins.onFlush(batch);
      await this.transport.send(batch);
      await this.queue.confirm(batch.map((e) => e.id));
      this.retry.reset();
      // Continue draining if more remain
      const remaining = await this.queue.size();
      if (remaining > 0) await this.uploadPending();
    } catch (error) {
      await this.queue.requeue(batch);
      this.plugins.notifyError(error, "pipeline.upload");
      this.retry.schedule();
      throw error;
    }
  }
}

function flattenMeta(
  staticMeta: ReturnType<typeof getCachedMetadata>,
  dynamicMeta: ReturnType<typeof getDynamicMeta>,
): EventProperties {
  const out: EventProperties = {};
  if (staticMeta.userAgent) out.$userAgent = staticMeta.userAgent;
  if (staticMeta.browser) out.$browser = staticMeta.browser;
  if (staticMeta.deviceCategory) out.$deviceCategory = staticMeta.deviceCategory;
  if (staticMeta.language) out.$language = staticMeta.language;
  if (staticMeta.timezone) out.$timezone = staticMeta.timezone;
  if (staticMeta.country) out.$country = staticMeta.country;
  if (staticMeta.countrySource) out.$countrySource = staticMeta.countrySource;
  if (staticMeta.viewport) {
    out.$viewportWidth = staticMeta.viewport.width;
    out.$viewportHeight = staticMeta.viewport.height;
  }
  if (staticMeta.screen) {
    out.$screenWidth = staticMeta.screen.width;
    out.$screenHeight = staticMeta.screen.height;
  }
  if (dynamicMeta.path) out.$path = dynamicMeta.path;
  if (dynamicMeta.referrer) out.$referrer = dynamicMeta.referrer;
  if (dynamicMeta.utm) {
    for (const [key, value] of Object.entries(dynamicMeta.utm)) {
      out[`$${key}`] = value;
    }
  }
  return out;
}
