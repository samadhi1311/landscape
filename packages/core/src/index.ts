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
export type { BrowserName, DeviceCategory } from "./metadata.js";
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

  whenReady(): Promise<void> {
    return this.ready;
  }

  track(name: string, properties?: EventProperties): LandscapeEvent | undefined {
    return isolate(
      () => this.pipeline.emit(name, properties ?? {}),
      this.config.onError,
      "track",
    )();
  }

  identify(userId: string, traits?: EventProperties): void {
    isolate(
      () => this.pipeline.identify(userId, traits ?? {}),
      this.config.onError,
      "identify",
    )();
  }

  setUserProperties(traits: EventProperties): void {
    isolate(
      () => this.pipeline.setUserProperties(traits),
      this.config.onError,
      "setUserProperties",
    )();
  }

  page(properties?: EventProperties): void {
    isolate(() => this.pipeline.page(properties ?? {}), this.config.onError, "page")();
  }

  setConsent(state: ConsentState): void {
    isolate(() => this.pipeline.setConsent(state), this.config.onError, "setConsent")();
  }

  getConsent(): ConsentState {
    return this.pipeline.getConsent();
  }

  registerPlugin(plugin: Plugin): void {
    isolate(() => this.pipeline.registerPlugin(plugin), this.config.onError, "registerPlugin")();
  }

  async flush(): Promise<void> {
    await this.ready;
    await isolateAsync(() => this.pipeline.flush(), this.config.onError, "flush");
  }

  reset(): void {
    isolate(() => {
      void this.pipeline.reset();
    }, this.config.onError, "reset")();
  }

  destroy(): void {
    this.pipeline.stop();
  }
}

export function init(config: LandscapeConfig = {}): LandscapeClient {
  if (client) client.destroy();
  client = new LandscapeClient(config);
  return client;
}

export function getClient(): LandscapeClient | null {
  return client;
}

export function track(name: string, properties?: EventProperties): LandscapeEvent | undefined {
  return client?.track(name, properties);
}

export function identify(userId: string, traits?: EventProperties): void {
  client?.identify(userId, traits);
}

export function setUserProperties(traits: EventProperties): void {
  client?.setUserProperties(traits);
}

export function page(properties?: EventProperties): void {
  client?.page(properties);
}

export function setConsent(state: ConsentState): void {
  client?.setConsent(state);
}

export async function flush(): Promise<void> {
  await client?.flush();
}

export function reset(): void {
  client?.reset();
}
