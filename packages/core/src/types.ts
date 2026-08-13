import type { CollectAutocaptureConfig } from "./autocapture/index.js";
import type { CollectMetadataConfig } from "./metadata.js";

/** JSON-serializable value used in event properties. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

/** Arbitrary JSON-serializable properties attached to an event. */
export type EventProperties = Record<string, JsonValue>;

/** Canonical in-memory analytics event. */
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

/** Active analytics session. */
export interface LandscapeSession {
  id: string;
  visitorId: string;
  startedAt: number;
  lastActivityAt: number;
  endedAt?: number;
  entryPage?: string;
  referrer?: string;
}

/** Anonymous visitor identity. */
export interface LandscapeVisitor {
  id: string;
  firstSeenAt: number;
  lastSeenAt: number;
}

/** Result of a schema validation attempt. */
export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  error?: unknown;
}

/** Pluggable event schema validator (Valibot/Zod adapters implement this). */
export interface Validator<T = unknown> {
  parse(input: unknown): ValidationResult<T>;
}

/** Transforms an event before it enters the batcher. */
export interface Enricher {
  (event: LandscapeEvent): LandscapeEvent;
}

/** Analytics consent flags. */
export interface ConsentState {
  analytics: boolean;
}

/** Context passed to plugins during `onInit`. */
export interface PluginContext {
  track: (name: string, properties?: EventProperties) => LandscapeEvent | undefined;
  getConsent: () => ConsentState;
}

/** First-party or host-supplied plugin with optional lifecycle hooks. */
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

/** Configuration for {@link LandscapeClient} / {@link init}. */
export interface LandscapeConfig {
  /** Host ingestion URL. Used by the default {@link HttpTransport}. */
  endpoint?: string;
  /** Custom transport. Overrides `endpoint` when provided. */
  transport?: Transport;
  /** Config-only KV store (visitor/session/consent). Never used for the event queue. */
  storage?: StorageAdapter;
  /** Durable event store. Defaults to IndexedDB with memory fallback. */
  eventStore?: EventStore;
  /** Optional schema validator for non-`$`-prefixed events. */
  validator?: Validator;
  /** Custom enrichers run after built-in metadata, before plugins. */
  enrichers?: Enricher[];
  /** Plugins registered at init. */
  plugins?: Plugin[];
  /** Max events per batch before flush. Default: `10`. */
  batchSize?: number;
  /** Interval flush cadence in ms. Default: `5000`. */
  flushIntervalMs?: number;
  /** Inactivity timeout that ends a session. Default: 30 minutes. */
  sessionTimeoutMs?: number;
  /** Hard max session duration. Default: 24 hours. */
  maxSessionMs?: number;
  /** Max durable queue size before oldest eviction. Default: `200`. */
  maxQueueSize?: number;
  /** Drop persisted events older than this. Default: 7 days. */
  maxEventAgeMs?: number;
  /** Retry backoff base in ms. Default: `1000`. */
  retryBaseMs?: number;
  /** Retry backoff cap in ms. Default: `60000`. */
  retryMaxMs?: number;
  /** Consecutive plugin errors before circuit-break. Default: `3`. */
  pluginCircuitBreakerThreshold?: number;
  /** Default analytics consent when none is stored. Defaults to `true`. */
  defaultConsent?: boolean;
  /**
   * Toggle automatic metadata collectors. Defaults to all enabled.
   * Pass `false` to disable all, or a partial map to disable specific collectors.
   */
  collectMetadata?: CollectMetadataConfig;
  /**
   * Toggle autocapture categories. Defaults to all enabled.
   * Pass `false` to disable all, or a partial map to disable specific categories.
   * `pageViews: false` also suppresses the initial `$pageview` (same as `autoPageViews: false`).
   */
  autocapture?: CollectAutocaptureConfig;
  /** Include element `innerText` on click/rage-click events. Default: `false`. */
  captureElementText?: boolean;
  /**
   * File extensions treated as `$file_download` targets.
   * Default: `pdf`, `zip`, `doc`, `docx`, `xls`, `xlsx`, `csv`, `dmg`, `exe`, `pkg`.
   */
  downloadExtensions?: string[];
  /** Opt-in PII path stripping for `$path` and click `href` pathnames (identity / no-op by default). */
  redactPath?: PathRedactor;
  /** Host-supplied pre-resolved country (e.g. SSR from a CDN header); short-circuits timezone/locale fallback. */
  country?: string;
  /** Log autocapture events via `console.debug`. Default: `false`. */
  debug?: boolean;
  /** Host error sink; public API never throws into the host app. */
  onError?: (error: unknown, source: string) => void;
  /** Emit `$pageview` on init when `window` is available. Default: `true`. */
  autoPageViews?: boolean;
}
