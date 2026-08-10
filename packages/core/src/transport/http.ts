import type { LandscapeEvent } from "../types.js";
import type { Transport } from "./transport.js";

/** sendBeacon → fetch(keepalive) → fetch (PRD §15.4) */
export class HttpTransport implements Transport {
  constructor(private endpoint: string) {}

  async send(batch: LandscapeEvent[]): Promise<void> {
    const body = JSON.stringify({ events: batch });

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
