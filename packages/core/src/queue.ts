import type { LandscapeEvent, StorageAdapter } from "./types.js";

const QUEUE_KEY = "queue";

export class EventQueue {
  private memory: LandscapeEvent[] = [];

  constructor(
    private storage: StorageAdapter,
    private maxSize: number,
  ) {
    const persisted = this.storage.get(QUEUE_KEY);
    if (Array.isArray(persisted)) {
      this.memory = persisted as LandscapeEvent[];
    }
  }

  enqueue(event: LandscapeEvent): void {
    if (this.memory.some((e) => e.id === event.id)) return;
    this.memory.push(event);
    while (this.memory.length > this.maxSize) {
      this.memory.shift();
    }
    this.persist();
  }

  enqueueMany(events: LandscapeEvent[]): void {
    for (const event of events) this.enqueue(event);
  }

  peek(limit?: number): LandscapeEvent[] {
    return this.memory.slice(0, limit ?? this.memory.length);
  }

  dequeue(count: number): LandscapeEvent[] {
    const batch = this.memory.splice(0, count);
    this.persist();
    return batch;
  }

  size(): number {
    return this.memory.length;
  }

  clear(): void {
    this.memory = [];
    this.persist();
  }

  private persist(): void {
    this.storage.set(QUEUE_KEY, this.memory);
  }
}
