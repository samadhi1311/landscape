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

export interface Transport {
  send(batch: LandscapeEvent[]): Promise<void>;
}

export interface StorageAdapter {
  get(key: string): unknown;
  set(key: string, value: unknown): void;
  remove(key: string): void;
}

export interface Enricher {
  (event: LandscapeEvent): LandscapeEvent;
}

export interface LandscapeConfig {
  endpoint?: string;
  transport?: Transport;
  storage?: StorageAdapter;
  validator?: Validator;
  enrichers?: Enricher[];
  batchSize?: number;
  flushIntervalMs?: number;
  sessionTimeoutMs?: number;
  maxSessionMs?: number;
  maxQueueSize?: number;
  debug?: boolean;
  onError?: (error: unknown, source: string) => void;
  autoPageViews?: boolean;
}
