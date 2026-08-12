import type { EventProperties, JsonValue, LandscapeEvent } from "../types.js";
import type { Transport } from "./transport.js";

/** Static per-page-load metadata keys that are safe to hoist into batch context (PRD §15.5). */
export const STATIC_CONTEXT_KEYS = [
  "$userAgent",
  "$browser",
  "$deviceCategory",
  "$language",
  "$timezone",
  "$country",
  "$countrySource",
  "$viewportWidth",
  "$viewportHeight",
  "$screenWidth",
  "$screenHeight",
] as const;

export type WireEnvelope = {
  events: LandscapeEvent[];
  context?: EventProperties;
};

/**
 * Hoist batch-invariant static metadata into a shared `context` object so it is
 * not repeated on every event over the wire. Does not mutate the input batch.
 */
export function splitBatchContext(batch: LandscapeEvent[]): WireEnvelope {
  if (batch.length === 0) return { events: [] };

  const context: EventProperties = {};
  const hoist = new Set<string>();

  for (const key of STATIC_CONTEXT_KEYS) {
    const first = batch[0]?.properties[key];
    if (first === undefined) continue;
    if (batch.every((e) => Object.is(e.properties[key], first))) {
      context[key] = first as JsonValue;
      hoist.add(key);
    }
  }

  if (hoist.size === 0) return { events: batch };

  const events = batch.map((event) => {
    const properties: EventProperties = {};
    for (const [k, v] of Object.entries(event.properties)) {
      if (!hoist.has(k)) properties[k] = v;
    }
    return { ...event, properties };
  });

  return { events, context };
}

/** sendBeacon → fetch(keepalive) → fetch (PRD §15.4); batch-context dedup per §15.5 */
export class HttpTransport implements Transport {
  constructor(private endpoint: string) {}

  async send(batch: LandscapeEvent[]): Promise<void> {
    const body = JSON.stringify(splitBatchContext(batch));

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      try {
        if (navigator.sendBeacon(this.endpoint, new Blob([body], { type: "application/json" }))) {
          return;
        }
      } catch {
        /* fall through */
      }
    }

    if (typeof fetch === "undefined") throw new Error("fetch unavailable");

    let res: Response;
    try {
      res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true,
      });
    } catch {
      res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });
    }
    if (!res.ok) throw new Error(`transport ${res.status}`);
  }
}
