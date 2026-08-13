import { createConfigStorage } from "./config-storage.js";
import { isolate, isolateAsync } from "./errors.js";
import { Pipeline } from "./pipeline.js";
import { IndexedDbEventStore } from "./storage/indexeddb.js";
import { MemoryEventStore } from "./storage/memory.js";
import { HttpTransport } from "./transport/http.js";
import type {
  ConsentState,
  EventProperties,
  EventStore,
  LandscapeConfig,
  LandscapeEvent,
  Plugin,
  StorageAdapter,
  Transport,
} from "./types.js";

export type {
  ConsentState,
  Enricher,
  EventProperties,
  EventStore,
  LandscapeConfig,
  LandscapeEvent,
  LandscapeSession,
  LandscapeVisitor,
  Plugin,
  PluginContext,
  StorageAdapter,
  Transport,
  ValidationResult,
  Validator,
} from "./types.js";

export {
  METADATA_COLLECTORS,
  getCachedMetadata,
  getDynamicMeta,
  resetMetadataCache,
} from "./metadata.js";
export type {
  BrowserName,
  CollectMetadataConfig,
  DeviceCategory,
  MetadataCollectorName,
} from "./metadata.js";
export {
  combineRedactors,
  redactNumericSegments,
  redactUuidSegments,
} from "./path-redaction.js";
export type { PathRedactor } from "./path-redaction.js";
export { resolveCountry } from "./country.js";
export type {
  CountryResult,
  CountrySource,
  HeaderLookup,
  ResolveCountryOptions,
} from "./country.js";
export { MemoryStorage, MemoryEventStore } from "./storage/memory.js";
export { IndexedDbEventStore } from "./storage/indexeddb.js";
export { ConfigStorage, createConfigStorage } from "./config-storage.js";
export { HttpTransport, splitBatchContext, STATIC_CONTEXT_KEYS } from "./transport/http.js";
export type { WireEnvelope } from "./transport/http.js";

let client: LandscapeClient | null = null;

function resolveEventStore(config: LandscapeConfig): EventStore {
  if (config.eventStore) return config.eventStore;
  if (typeof indexedDB !== "undefined") return new IndexedDbEventStore();
  return new MemoryEventStore();
}

/**
 * Instance-style Landscape client. Prefer {@link init} for the singleton API.
 */
export class LandscapeClient {
  private pipeline: Pipeline;
  private ready: Promise<void>;

  constructor(private config: LandscapeConfig = {}) {
    const storage: StorageAdapter = config.storage ?? createConfigStorage();
    const transport: Transport =
      config.transport ??
      (config.endpoint
        ? new HttpTransport(config.endpoint)
        : {
            async send() {
              /* no-op transport when no endpoint configured */
            },
          });
    const eventStore = resolveEventStore(config);

    this.pipeline = new Pipeline({ ...config, storage, transport, eventStore });
    this.ready = this.pipeline.start().then(() => {
      if (config.autoPageViews !== false && typeof window !== "undefined") {
        this.page();
      }
    });
  }

  /** Resolves when the pipeline has started and any auto page view has been queued. */
  whenReady(): Promise<void> {
    return this.ready;
  }

  /**
   * Records a named event.
   * @param name Event name (`$`-prefixed names are reserved for built-ins).
   * @param properties Arbitrary JSON-serializable event properties.
   * @returns The recorded event, or `undefined` if consent is denied or validation failed.
   * @example
   * ```ts
   * client.track("button_clicked", { id: "cta" });
   * ```
   */
  track(name: string, properties?: EventProperties): LandscapeEvent | undefined {
    return isolate(
      () => this.pipeline.emit(name, properties ?? {}),
      this.config.onError,
      "track",
    )();
  }

  /**
   * Associates subsequent events with a known user.
   * @param userId Stable host-owned user identifier.
   * @param traits Optional traits merged into the `$identify` event.
   * @example
   * ```ts
   * client.identify("user_123", { plan: "pro" });
   * ```
   */
  identify(userId: string, traits?: EventProperties): void {
    isolate(
      () => this.pipeline.identify(userId, traits ?? {}),
      this.config.onError,
      "identify",
    )();
  }

  /**
   * Updates user traits without changing the user id.
   * @param traits Traits to merge and emit as `$user_properties`.
   */
  setUserProperties(traits: EventProperties): void {
    isolate(
      () => this.pipeline.setUserProperties(traits),
      this.config.onError,
      "setUserProperties",
    )();
  }

  /**
   * Emits a `$pageview` with URL/path/title when available.
   * @param properties Extra properties merged into the page view.
   */
  page(properties?: EventProperties): void {
    isolate(() => this.pipeline.page(properties ?? {}), this.config.onError, "page")();
  }

  /**
   * Updates analytics consent. When granted, drains any pending durable queue.
   * @param state Consent flags (`{ analytics: boolean }`).
   * @example
   * ```ts
   * client.setConsent({ analytics: false });
   * ```
   */
  setConsent(state: ConsentState): void {
    isolate(() => this.pipeline.setConsent(state), this.config.onError, "setConsent")();
  }

  /** Returns the current consent state. */
  getConsent(): ConsentState {
    return this.pipeline.getConsent();
  }

  /**
   * Registers a plugin after init.
   * @param plugin Plugin implementing optional lifecycle hooks.
   */
  registerPlugin(plugin: Plugin): void {
    isolate(() => this.pipeline.registerPlugin(plugin), this.config.onError, "registerPlugin")();
  }

  /** Flushes the in-memory batch and attempts to upload the durable queue. */
  async flush(): Promise<void> {
    await this.ready;
    await isolateAsync(() => this.pipeline.flush(), this.config.onError, "flush");
  }

  /** Clears visitor/session identity and the durable event queue. */
  reset(): void {
    isolate(() => {
      void this.pipeline.reset();
    }, this.config.onError, "reset")();
  }

  /** Stops timers and listeners. Does not clear stored identity. */
  destroy(): void {
    this.pipeline.stop();
  }
}

/**
 * Creates (or replaces) the singleton Landscape client.
 * @param config Client configuration.
 * @returns The active {@link LandscapeClient}.
 * @example
 * ```ts
 * import { init, track } from "@hyperreal/landscape-core";
 *
 * init({ endpoint: "/api/events" });
 * track("signed_up", { plan: "pro" });
 * ```
 */
export function init(config: LandscapeConfig = {}): LandscapeClient {
  if (client) client.destroy();
  client = new LandscapeClient(config);
  return client;
}

/**
 * Returns the active singleton client, or `null` if {@link init} has not been called.
 */
export function getClient(): LandscapeClient | null {
  return client;
}

/**
 * Records an event through the active client. No-ops if `init()` has not been called.
 * @param name Event name (`$`-prefixed names are reserved for built-ins).
 * @param properties Arbitrary JSON-serializable event properties.
 * @returns The recorded event, or `undefined` if consent is denied, validation failed, or no client is initialized.
 * @example
 * ```ts
 * track("button_clicked", { id: "cta" });
 * ```
 */
export function track(name: string, properties?: EventProperties): LandscapeEvent | undefined {
  return client?.track(name, properties);
}

/**
 * Associates subsequent events with a known user via the active client.
 * @param userId Stable host-owned user identifier.
 * @param traits Optional traits merged into the `$identify` event.
 * @example
 * ```ts
 * identify("user_123", { plan: "pro" });
 * ```
 */
export function identify(userId: string, traits?: EventProperties): void {
  client?.identify(userId, traits);
}

/**
 * Updates user traits via the active client without changing the user id.
 * @param traits Traits to merge and emit as `$user_properties`.
 */
export function setUserProperties(traits: EventProperties): void {
  client?.setUserProperties(traits);
}

/**
 * Emits a `$pageview` via the active client.
 * @param properties Extra properties merged into the page view.
 */
export function page(properties?: EventProperties): void {
  client?.page(properties);
}

/**
 * Updates analytics consent on the active client.
 * @param state Consent flags (`{ analytics: boolean }`).
 * @example
 * ```ts
 * setConsent({ analytics: false });
 * ```
 */
export function setConsent(state: ConsentState): void {
  client?.setConsent(state);
}

/**
 * Flushes the active client's in-memory batch and durable queue.
 */
export async function flush(): Promise<void> {
  await client?.flush();
}

/**
 * Clears visitor/session identity and the durable queue on the active client.
 */
export function reset(): void {
  client?.reset();
}
