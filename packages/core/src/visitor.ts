import type { LandscapeVisitor, StorageAdapter } from "./types.js";
import { createId } from "./id.js";

const VISITOR_KEY = "visitor";

export class VisitorManager {
  constructor(private storage: StorageAdapter) {}

  getOrCreate(): LandscapeVisitor {
    const existing = this.storage.get(VISITOR_KEY) as LandscapeVisitor | null;
    const now = Date.now();
    if (existing?.id) {
      const updated: LandscapeVisitor = { ...existing, lastSeenAt: now };
      this.storage.set(VISITOR_KEY, updated);
      return updated;
    }
    const visitor: LandscapeVisitor = {
      id: createId(),
      firstSeenAt: now,
      lastSeenAt: now,
    };
    this.storage.set(VISITOR_KEY, visitor);
    return visitor;
  }

  reset(): LandscapeVisitor {
    this.storage.remove(VISITOR_KEY);
    return this.getOrCreate();
  }
}
