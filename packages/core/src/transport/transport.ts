import type { LandscapeEvent } from "../types.js";

/**
 * Delivers a batch of in-memory events. Implementations own their wire format;
 * `HttpTransport` uses `{ events, context? }` with batch-context dedup (PRD §15.5).
 */
export interface Transport {
  send(batch: LandscapeEvent[]): Promise<void>;
}
