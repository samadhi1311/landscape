import type { LandscapeEvent, Transport } from "../types.js";

export class HttpTransport implements Transport {
  constructor(private endpoint: string) {}

  async send(batch: LandscapeEvent[]): Promise<void> {
    const body = JSON.stringify({ events: batch });

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function" &&
      typeof document !== "undefined" &&
      document.visibilityState === "hidden"
    ) {
      const blob = new Blob([body], { type: "application/json" });
      const ok = navigator.sendBeacon(this.endpoint, blob);
      if (ok) return;
    }

    const res = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });

    if (!res.ok) {
      throw new Error(`Landscape transport failed: ${res.status}`);
    }
  }
}
