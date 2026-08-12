import { HttpTransport, resolveCountry } from "@hyperreal/landscape-core";
import type {
  EventProperties,
  HeaderLookup,
  LandscapeEvent,
  Transport,
  Validator,
} from "@hyperreal/landscape-core";

export interface ServerEventContext {
  visitorId?: string;
  sessionId?: string;
  userId?: string;
  headers?: HeaderLookup;
  timeZone?: string;
  locale?: string;
}

export interface LandscapeServerConfig {
  endpoint?: string;
  transport?: Transport;
  validator?: Validator;
  batchSize?: number;
  flushIntervalMs?: number;
  defaultProperties?: EventProperties;
  /** Custom CDN/proxy header names for country resolution. */
  countryHeaders?: string[];
  onError?: (error: unknown, source: string) => void;
}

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
