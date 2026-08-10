import type { StorageAdapter } from "./storage/adapter.js";
import type { ConsentState } from "./types.js";

const CONSENT_KEY = "consent";

export class ConsentManager {
  constructor(
    private storage: StorageAdapter,
    private defaultConsent: boolean,
  ) {}

  getConsent(): ConsentState {
    const stored = this.storage.get(CONSENT_KEY) as ConsentState | null;
    if (stored && typeof stored.analytics === "boolean") return stored;
    return { analytics: this.defaultConsent };
  }

  setConsent(state: ConsentState): void {
    this.storage.set(CONSENT_KEY, { analytics: Boolean(state.analytics) });
  }

  isAllowed(): boolean {
    return this.getConsent().analytics === true;
  }
}
