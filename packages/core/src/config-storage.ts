import type { StorageAdapter } from "./storage/adapter.js";
import { MemoryStorage } from "./storage/memory.js";

/**
 * Tiny config store for visitor ID, session, and consent (PRD §5.6).
 * Degrades localStorage → sessionStorage → in-memory (PRD §5 / plan §2.2).
 * Never used for the event queue.
 */
export class ConfigStorage implements StorageAdapter {
  private fallback = new MemoryStorage();
  private storage: Storage | null;

  constructor(private prefix = "landscape:") {
    this.storage = pickStorage();
  }

  get(key: string): unknown {
    if (!this.storage) return this.fallback.get(key);
    try {
      const raw = this.storage.getItem(this.prefix + key);
      if (raw == null) return null;
      return JSON.parse(raw) as unknown;
    } catch {
      return this.fallback.get(key);
    }
  }

  set(key: string, value: unknown): void {
    if (!this.storage) {
      this.fallback.set(key, value);
      return;
    }
    try {
      this.storage.setItem(this.prefix + key, JSON.stringify(value));
    } catch {
      this.fallback.set(key, value);
    }
  }

  remove(key: string): void {
    if (!this.storage) {
      this.fallback.remove(key);
      return;
    }
    try {
      this.storage.removeItem(this.prefix + key);
    } catch {
      this.fallback.remove(key);
    }
  }
}

function pickStorage(): Storage | null {
  for (const candidate of [() => localStorage, () => sessionStorage]) {
    try {
      const storage = candidate();
      const key = "__landscape_test__";
      storage.setItem(key, "1");
      storage.removeItem(key);
      return storage;
    } catch {
      continue;
    }
  }
  return null;
}

export function createConfigStorage(): StorageAdapter {
  return new ConfigStorage();
}
