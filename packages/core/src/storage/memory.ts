import type { LandscapeEvent } from "../types.js";
import type { EventStore, StorageAdapter } from "./adapter.js";

/** In-memory KV store used as config-storage fallback. */
export class MemoryStorage implements StorageAdapter {
  private store = new Map<string, unknown>();

  get(key: string): unknown {
    return this.store.has(key) ? this.store.get(key) : null;
  }

  set(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  remove(key: string): void {
    this.store.delete(key);
  }
}

/** In-memory event store used when IndexedDB is unavailable. */
export class MemoryEventStore implements EventStore {
  private events: LandscapeEvent[] = [];

  async add(events: LandscapeEvent[]): Promise<void> {
    const ids = new Set(this.events.map((e) => e.id));
    for (const event of events) {
      if (ids.has(event.id)) continue;
      ids.add(event.id);
      this.events.push(event);
    }
  }

  async getAll(): Promise<LandscapeEvent[]> {
    return this.events.slice().sort((a, b) => a.timestamp - b.timestamp);
  }

  async removeByIds(ids: string[]): Promise<void> {
    const remove = new Set(ids);
    this.events = this.events.filter((e) => !remove.has(e.id));
  }

  async count(): Promise<number> {
    return this.events.length;
  }

  async clear(): Promise<void> {
    this.events = [];
  }
}
