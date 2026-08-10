import type { LandscapeEvent } from "../types.js";

/** Synchronous key/value store for config values (visitor, session, consent). */
export interface StorageAdapter {
  get(key: string): unknown;
  set(key: string, value: unknown): void;
  remove(key: string): void;
}

/** Async durable store for the event queue (IndexedDB primary, memory fallback). */
export interface EventStore {
  add(events: LandscapeEvent[]): Promise<void>;
  getAll(): Promise<LandscapeEvent[]>;
  removeByIds(ids: string[]): Promise<void>;
  count(): Promise<number>;
  clear(): Promise<void>;
}
