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
      (batch) => this.deliver(batch, "fresh"),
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
    const meta = {
      ...getCachedMetadata(this.collectMetadata, this.presetCountry),
      ...getDynamicMeta(this.collectMetadata, this.redactPath),
    };

    let event: LandscapeEvent = {
      id: createId(),
      name,
      properties: {
        ...meta,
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
          event.properties = { ...meta, ...data.properties };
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
    this.emit("$identify", { userId, ...traits });
  }

  setUserProperties(traits: EventProperties): void {
    if (!this.consent.isAllowed()) return;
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
    this.session.reset();
    this.visitor.reset();
    await this.queue.clear();
    this.retry.reset();
  }

  private async uploadPending(): Promise<void> {
    if (!this.consent.isAllowed()) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      this.retry.schedule();
      return;
    }
    const batch = await this.queue.drain();
    if (batch.length) await this.deliver(batch, "queued");
  }

  private async deliver(batch: LandscapeEvent[], mode: "fresh" | "queued"): Promise<void> {
    if (mode === "fresh") await this.queue.enqueue(batch);
    const source = mode === "fresh" ? "pipeline.send" : "pipeline.upload";
    try {
      this.plugins.onFlush(batch);
      await this.transport.send(batch);
      await this.queue.confirm(batch.map((e) => e.id));
      this.retry.reset();
      if (mode === "queued" && (await this.queue.size()) > 0) await this.uploadPending();
    } catch (error) {
      if (mode === "queued") await this.queue.requeue(batch);
      this.plugins.notifyError(error, source);
      this.onError?.(error, source);
      this.retry.schedule();
      if (mode === "queued") throw error;
    }
  }
}
