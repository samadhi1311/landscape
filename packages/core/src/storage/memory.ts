import type { StorageAdapter } from "../types.js";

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
