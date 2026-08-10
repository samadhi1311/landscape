import type { LandscapeEvent } from "./types.js";
import type { EventStore } from "./storage/adapter.js";

export class EventQueue {
  private inflight = new Set<string>();

  constructor(
    private store: EventStore,
    private maxSize: number,
    private maxEventAgeMs = 7 * 24 * 60 * 60 * 1000,
  ) {}

  async enqueue(events: LandscapeEvent | LandscapeEvent[]): Promise<void> {
    const list = Array.isArray(events) ? events : [events];
    if (list.length === 0) return;
    await this.store.add(list);
    await this.evict();
  }

  async requeue(events: LandscapeEvent[]): Promise<void> {
    for (const event of events) this.inflight.delete(event.id);
    await this.enqueue(events);
  }

  async drain(maxSize?: number): Promise<LandscapeEvent[]> {
    await this.evict();
    const all = await this.store.getAll();
    const available = all.filter((e) => !this.inflight.has(e.id));
    const limit = maxSize ?? this.maxSize;
    const batch = available.slice(0, limit);
    for (const event of batch) this.inflight.add(event.id);
    return batch;
  }

  async confirm(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    await this.store.removeByIds(ids);
    for (const id of ids) this.inflight.delete(id);
  }

  async size(): Promise<number> {
    return this.store.count();
  }

  async clear(): Promise<void> {
    this.inflight.clear();
    await this.store.clear();
  }

  private async evict(): Promise<void> {
    const all = await this.store.getAll();
    const now = Date.now();
    const staleIds = all
      .filter((e) => now - e.timestamp > this.maxEventAgeMs)
      .map((e) => e.id);

    let overflowIds: string[] = [];
    const remaining = all.filter((e) => !staleIds.includes(e.id));
    if (remaining.length > this.maxSize) {
      overflowIds = remaining
        .slice(0, remaining.length - this.maxSize)
        .map((e) => e.id);
    }

    const remove = [...staleIds, ...overflowIds];
    if (remove.length > 0) await this.store.removeByIds(remove);
  }
}
