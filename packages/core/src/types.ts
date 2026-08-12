export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export type EventProperties = Record<string, JsonValue>;

export interface LandscapeEvent {
  id: string;
  name: string;
  properties: EventProperties;
  timestamp: number;
  sessionId: string;
  visitorId: string;
  userId?: string;
  schemaVersion?: string;
}

export interface LandscapeSession {
  id: string;
  visitorId: string;
  startedAt: number;
  lastActivityAt: number;
  endedAt?: number;
  entryPage?: string;
  referrer?: string;
}

export interface LandscapeVisitor {
  id: string;
  firstSeenAt: number;
  lastSeenAt: number;
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: unknown;
}

export interface Validator<T = unknown> {
  parse(input: unknown): ValidationResult<T>;
}

export interface Enricher {
  (event: LandscapeEvent): LandscapeEvent;
}

export interface ConsentState {
  analytics: boolean;
}

export interface PluginContext {
  track: (name: string, properties?: EventProperties) => LandscapeEvent | undefined;
  getConsent: () => ConsentState;
}

export interface Plugin {
  name: string;
  onInit?(ctx: PluginContext): void;
  onBeforeTrack?(event: LandscapeEvent): LandscapeEvent | null | undefined;
  onAfterTrack?(event: LandscapeEvent): void;
  onFlush?(batch: LandscapeEvent[]): void;
  onError?(err: unknown, source: string): void;
}

export type {
  EventStore,
  StorageAdapter,
} from "./storage/adapter.js";
export type { Transport } from "./transport/transport.js";

import type { PathRedactor } from "./path-redaction.js";
import type { EventStore, StorageAdapter } from "./storage/adapter.js";
import type { Transport } from "./transport/transport.js";

export type { PathRedactor };

export interface LandscapeConfig {
  endpoint?: string;
  transport?: Transport;
  /** Config-only KV store (visitor/session/consent). Never used for the event queue. */
  storage?: StorageAdapter;
  /** Durable event store. Defaults to IndexedDB with memory fallback. */
  eventStore?: EventStore;
  validator?: Validator;
  enrichers?: Enricher[];
  plugins?: Plugin[];
  batchSize?: number;
  flushIntervalMs?: number;
  sessionTimeoutMs?: number;
  maxSessionMs?: number;
  maxQueueSize?: number;
  maxEventAgeMs?: number;
  retryBaseMs?: number;
  retryMaxMs?: number;
  pluginCircuitBreakerThreshold?: number;
  /** Default analytics consent when none is stored. Defaults to `true`. */
  defaultConsent?: boolean;
  /** Toggle automatic metadata collectors. Defaults to enabled. */
  collectMetadata?: boolean;
  /** Opt-in PII path stripping for `$path` (identity / no-op by default). */
  redactPath?: PathRedactor;
  /** Host-supplied pre-resolved country (e.g. SSR from a CDN header); short-circuits timezone/locale fallback. */
  country?: string;
  debug?: boolean;
  onError?: (error: unknown, source: string) => void;
  autoPageViews?: boolean;
}
