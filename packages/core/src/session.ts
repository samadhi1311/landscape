import type { LandscapeSession, StorageAdapter } from "./types.js";
import { createId } from "./id.js";

const SESSION_KEY = "session";

export class SessionManager {
  constructor(
    private storage: StorageAdapter,
    private timeoutMs: number,
    private maxSessionMs: number,
  ) {}

  getOrCreate(visitorId: string): LandscapeSession {
    const now = Date.now();
    const existing = this.storage.get(SESSION_KEY) as LandscapeSession | null;

    if (existing?.id && existing.visitorId === visitorId) {
      const inactive = now - existing.lastActivityAt > this.timeoutMs;
      const expired = now - existing.startedAt > this.maxSessionMs;
      if (!inactive && !expired) {
        const updated: LandscapeSession = { ...existing, lastActivityAt: now };
        this.storage.set(SESSION_KEY, updated);
        return updated;
      }
    }

    const session: LandscapeSession = {
      id: createId(),
      visitorId,
      startedAt: now,
      lastActivityAt: now,
      entryPage: typeof location !== "undefined" ? location.href : undefined,
      referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
    };
    this.storage.set(SESSION_KEY, session);
    return session;
  }

  touch(visitorId: string): LandscapeSession {
    return this.getOrCreate(visitorId);
  }

  reset(): void {
    this.storage.remove(SESSION_KEY);
  }
}
