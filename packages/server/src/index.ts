import { HttpTransport, resolveCountry } from "@hyperreal/landscape-core";
import type {
  EventProperties,
  HeaderLookup,
  LandscapeEvent,
  Transport,
  Validator,
} from "@hyperreal/landscape-core";

/** Per-call context for server-side event emission. */
export interface ServerEventContext {
  visitorId?: string;
  sessionId?: string;
  userId?: string;
  /** Request headers used for CDN country resolution. */
  headers?: HeaderLookup;
  timeZone?: string;
  locale?: string;
}

/** Configuration for {@link LandscapeServerClient}. */
export interface LandscapeServerConfig {
  /** Host ingestion URL. Used by the default {@link HttpTransport}. */
  endpoint?: string;
  /** Custom transport. Overrides `endpoint` when provided. */
  transport?: Transport;
  /** Optional schema validator for non-`$`-prefixed events. */
  validator?: Validator;
  /** Max events per batch before flush. Default: `10`. */
  batchSize?: number;
  /** Interval flush cadence in ms. Default: `5000`. */
  flushIntervalMs?: number;
  /** Properties merged into every tracked event. */
  defaultProperties?: EventProperties;
  /** Custom CDN/proxy header names for country resolution. */
  countryHeaders?: string[];
  onError?: (error: unknown, source: string) => void;
}

/**
 * Lightweight Node/edge client for server-side event emission.
 * Batches in memory and flushes via transport; no browser persistence.
 */
export class LandscapeServerClient {
  private buffer: LandscapeEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private flushing = false;
  private transport: Transport;
  private visitorId: string;
  private sessionId: string;

  constructor(private config: LandscapeServerConfig = {}) {
    this.transport =
      config.transport ??
      (config.endpoint
        ? new HttpTransport(config.endpoint)
        : {
            async send() {
              /* no-op when no endpoint configured */
            },
          });
    this.visitorId = createId();
    this.sessionId = createId();
    this.start();
  }

  /**
   * Records a server-side event.
   * @param name Event name.
   * @param properties Event properties.
   * @param context Optional visitor/session/user and geo hints from the request.
   * @returns The recorded event, or `undefined` on validation failure.
   */
  track(
    name: string,
    properties: EventProperties = {},
    context: ServerEventContext = {},
  ): LandscapeEvent | undefined {
    try {
      if (this.config.validator && !name.startsWith("$")) {
        const result = this.config.validator.parse({ name, properties });
        if (!result.success) {
          this.config.onError?.(
            result.error ?? new Error("validation failed"),
            "server.validate",
          );
          return undefined;
        }
        if (result.data && typeof result.data === "object") {
          const data = result.data as {
            properties?: EventProperties;
            schemaVersion?: string;
          };
          if (data.properties) properties = data.properties;
        }
      }

      const eventProps: EventProperties = {
        ...(this.config.defaultProperties ?? {}),
        ...properties,
      };

      const { country, source } = resolveCountry({
        headers: context.headers,
        extraHeaders: this.config.countryHeaders,
        timeZone: context.timeZone,
        locale: context.locale,
      });
      if (country) {
        eventProps.$country = country;
        eventProps.$countrySource = source;
      }

      const event: LandscapeEvent = {
        id: createId(),
        name,
        properties: eventProps,
        timestamp: Date.now(),
        sessionId: context.sessionId ?? this.sessionId,
        visitorId: context.visitorId ?? this.visitorId,
        ...(context.userId ? { userId: context.userId } : {}),
      };

      this.buffer.push(event);
      if (this.buffer.length >= (this.config.batchSize ?? 10)) {
        void this.flush();
      }
      return event;
    } catch (error) {
      this.config.onError?.(error, "server.track");
      return undefined;
    }
  }

  /** Sends the current in-memory batch via transport. */
  async flush(): Promise<void> {
    if (this.buffer.length === 0 || this.flushing) return;
    this.flushing = true;
    const batch = this.buffer.splice(0, this.buffer.length);
    try {
      await this.transport.send(batch);
    } catch (error) {
      this.buffer.unshift(...batch);
      this.config.onError?.(error, "server.flush");
      throw error;
    } finally {
      this.flushing = false;
    }
  }

  /** Stops the interval timer and flushes remaining events. */
  async shutdown(): Promise<void> {
    this.stop();
    await this.flush();
  }

  private start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.flush();
    }, this.config.flushIntervalMs ?? 5000);
    if (typeof this.timer === "object" && "unref" in this.timer) {
      this.timer.unref();
    }
  }

  private stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

/**
 * Creates a {@link LandscapeServerClient}.
 * @param config Server client configuration.
 */
export function createServerClient(
  config: LandscapeServerConfig = {},
): LandscapeServerClient {
  return new LandscapeServerClient(config);
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `lr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
