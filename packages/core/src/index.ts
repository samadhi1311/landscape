import { isolate, isolateAsync } from "./errors.js";
import { Pipeline } from "./pipeline.js";
import { createDefaultStorage } from "./storage/local-storage.js";
import { MemoryStorage } from "./storage/memory.js";
import { HttpTransport } from "./transport/http.js";
import type {
  EventProperties,
  LandscapeConfig,
  LandscapeEvent,
  StorageAdapter,
  Transport,
} from "./types.js";

export type {
  Enricher,
  EventProperties,
  LandscapeConfig,
  LandscapeEvent,
  LandscapeSession,
  LandscapeVisitor,
  StorageAdapter,
  Transport,
  ValidationResult,
  Validator,
} from "./types.js";

export { MemoryStorage } from "./storage/memory.js";
export { LocalStorageAdapter, createDefaultStorage } from "./storage/local-storage.js";
export { HttpTransport } from "./transport/http.js";

let client: LandscapeClient | null = null;

export class LandscapeClient {
  private pipeline: Pipeline;

  constructor(private config: LandscapeConfig = {}) {
    const storage: StorageAdapter = config.storage ?? createDefaultStorage();
    const transport: Transport =
      config.transport ??
      (config.endpoint
        ? new HttpTransport(config.endpoint)
        : {
            async send() {
              /* no-op transport when no endpoint configured */
            },
          });

    this.pipeline = new Pipeline({ ...config, storage, transport });
    this.pipeline.start();

    if (config.autoPageViews !== false && typeof window !== "undefined") {
      this.page();
    }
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

  async flush(): Promise<void> {
    await isolateAsync(() => this.pipeline.flush(), this.config.onError, "flush");
  }

  reset(): void {
    isolate(() => this.pipeline.reset(), this.config.onError, "reset")();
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

export async function flush(): Promise<void> {
  await client?.flush();
}

export function reset(): void {
  client?.reset();
}
