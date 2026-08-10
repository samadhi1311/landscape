import type { LandscapeEvent } from "../types.js";
import type { EventStore } from "./adapter.js";
import { MemoryEventStore } from "./memory.js";

const DB = "landscape";
const VER = 1;
const STORE = "events";

/** Primary offline event store (PRD §7.7). Falls back to memory. */
export class IndexedDbEventStore implements EventStore {
  private db: Promise<IDBDatabase> | null = null;
  private mem: MemoryEventStore | null = null;

  constructor(
    private dbName = DB,
    private storeName = STORE,
  ) {}

  private async backend(): Promise<EventStore | IDBDatabase> {
    if (this.mem) return this.mem;
    if (typeof indexedDB === "undefined") {
      this.mem = new MemoryEventStore();
      return this.mem;
    }
    try {
      this.db ??= new Promise((resolve, reject) => {
        try {
          const req = indexedDB.open(this.dbName, VER);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains(this.storeName)) {
              const s = db.createObjectStore(this.storeName, { keyPath: "id" });
              s.createIndex("sessionId", "sessionId");
              s.createIndex("timestamp", "timestamp");
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error ?? new Error("idb open"));
        } catch (e) {
          reject(e);
        }
      });
      return await this.db;
    } catch {
      this.mem = new MemoryEventStore();
      this.db = null;
      return this.mem;
    }
  }

  async add(events: LandscapeEvent[]): Promise<void> {
    if (!events.length) return;
    const b = await this.backend();
    if (!(b instanceof IDBDatabase)) return b.add(events);
    await tx(b, this.storeName, "readwrite", (s) => {
      for (const e of events) s.put(e);
    });
  }

  async getAll(): Promise<LandscapeEvent[]> {
    const b = await this.backend();
    if (!(b instanceof IDBDatabase)) return b.getAll();
    return new Promise((resolve, reject) => {
      const req = b.transaction(this.storeName).objectStore(this.storeName).index("timestamp").getAll();
      req.onsuccess = () => resolve((req.result as LandscapeEvent[]) ?? []);
      req.onerror = () => reject(req.error ?? new Error("idb getAll"));
    });
  }

  async removeByIds(ids: string[]): Promise<void> {
    if (!ids.length) return;
    const b = await this.backend();
    if (!(b instanceof IDBDatabase)) return b.removeByIds(ids);
    await tx(b, this.storeName, "readwrite", (s) => {
      for (const id of ids) s.delete(id);
    });
  }

  async count(): Promise<number> {
    const b = await this.backend();
    if (!(b instanceof IDBDatabase)) return b.count();
    return new Promise((resolve, reject) => {
      const req = b.transaction(this.storeName).objectStore(this.storeName).count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error("idb count"));
    });
  }

  async clear(): Promise<void> {
    const b = await this.backend();
    if (!(b instanceof IDBDatabase)) return b.clear();
    await tx(b, this.storeName, "readwrite", (s) => s.clear());
  }
}

function tx(
  db: IDBDatabase,
  store: string,
  mode: IDBTransactionMode,
  run: (s: IDBObjectStore) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    run(t.objectStore(store));
    t.oncomplete = () => resolve();
    t.onerror = () => reject(t.error ?? new Error("idb tx"));
  });
}
