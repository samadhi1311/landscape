import type { StorageAdapter } from "./storage/adapter.js";
import { MemoryStorage } from "./storage/memory.js";

/**
 * Tiny localStorage-backed store for config-only values (visitor ID, session, consent).
 * Never used for the event queue (PRD §5.6).
 */
export class ConfigStorage implements StorageAdapter {
  private fallback = new MemoryStorage();
  private available: boolean;

  constructor(private prefix = "landscape:") {
    this.available = canUseLocalStorage();
  }

  get(key: string): unknown {
    if (!this.available) return this.fallback.get(key);
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (raw == null) return null;
      return JSON.parse(raw) as unknown;
    } catch {
      return this.fallback.get(key);
    }
  }

  set(key: string, value: unknown): void {
    if (!this.available) {
      this.fallback.set(key, value);
      return;
    }
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch {
      this.fallback.set(key, value);
    }
  }

  remove(key: string): void {
    if (!this.available) {
      this.fallback.remove(key);
      return;
    }
    try {
      localStorage.removeItem(this.prefix + key);
    } catch {
      this.fallback.remove(key);
    }
  }
}

function canUseLocalStorage(): boolean {
  try {
    if (typeof localStorage === "undefined") return false;
    const key = "__landscape_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function createConfigStorage(): StorageAdapter {
  return new ConfigStorage();
}
