import { Batcher } from "./batcher.js";
import { createId } from "./id.js";
import { EventQueue } from "./queue.js";
import { SessionManager } from "./session.js";
import type {
  Enricher,
  EventProperties,
  LandscapeConfig,
  LandscapeEvent,
  Transport,
  Validator,
} from "./types.js";
import { VisitorManager } from "./visitor.js";

export class Pipeline {
  private visitor: VisitorManager;
  private session: SessionManager;
  private queue: EventQueue;
  private batcher: Batcher;
  private transport: Transport;
  private validator?: Validator;
  private enrichers: Enricher[];
  private userId?: string;
  private userTraits: EventProperties = {};
  private onError?: (error: unknown, source: string) => void;

  constructor(config: LandscapeConfig & { transport: Transport; storage: import("./types.js").StorageAdapter }) {
    this.transport = config.transport;
    this.validator = config.validator;
    this.enrichers = config.enrichers ?? [];
    this.onError = config.onError;
    this.visitor = new VisitorManager(config.storage);
    this.session = new SessionManager(
      config.storage,
      config.sessionTimeoutMs ?? 30 * 60 * 1000,
      config.maxSessionMs ?? 24 * 60 * 60 * 1000,
    );
    this.queue = new EventQueue(config.storage, config.maxQueueSize ?? 200);
    this.batcher = new Batcher(
      config.batchSize ?? 10,
      config.flushIntervalMs ?? 5000,
      (batch) => this.sendBatch(batch),
      this.onError,
    );
  }

  start(): void {
    this.batcher.start();
    const pending = this.queue.peek();
    if (pending.length > 0) {
      this.queue.clear();
      for (const event of pending) this.batcher.push(event);
    }
  }

  stop(): void {
    this.batcher.stop();
  }

  emit(name: string, properties: EventProperties = {}): LandscapeEvent | undefined {
    const visitor = this.visitor.getOrCreate();
    const session = this.session.touch(visitor.id);

    let event: LandscapeEvent = {
      id: createId(),
      name,
      properties,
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
        if (data.properties) event.properties = data.properties;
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

    this.batcher.push(event);
    return event;
  }

  identify(userId: string, traits: EventProperties = {}): void {
    this.userId = userId;
    this.userTraits = { ...this.userTraits, ...traits };
    this.emit("$identify", { userId, ...traits });
  }

  setUserProperties(traits: EventProperties): void {
    this.userTraits = { ...this.userTraits, ...traits };
    this.emit("$user_properties", traits);
  }

  page(properties: EventProperties = {}): void {
    const url = typeof location !== "undefined" ? location.href : "";
    const path = typeof location !== "undefined" ? location.pathname : "";
    const title = typeof document !== "undefined" ? document.title : "";
    this.emit("$pageview", { url, path, title, ...properties });
  }

  async flush(): Promise<void> {
    await this.batcher.flush();
  }

  reset(): void {
    this.userId = undefined;
    this.userTraits = {};
    this.session.reset();
    this.visitor.reset();
    this.queue.clear();
  }

  private async sendBatch(batch: LandscapeEvent[]): Promise<void> {
    try {
      await this.transport.send(batch);
    } catch (error) {
      this.queue.enqueueMany(batch);
      throw error;
    }
  }
}
