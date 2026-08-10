import { describe, expect, it, vi } from "vitest";
import { Pipeline } from "../src/pipeline.js";
import { MemoryEventStore, MemoryStorage } from "../src/storage/memory.js";
import type { LandscapeEvent, Transport } from "../src/types.js";

describe("consent gate", () => {
  it("blocks queue, store, and network when consent denied", async () => {
    const sent: LandscapeEvent[][] = [];
    const store = new MemoryEventStore();
    const transport: Transport = {
      async send(batch) {
        sent.push(batch);
      },
    };
    const pipeline = new Pipeline({
      transport,
      storage: new MemoryStorage(),
      eventStore: store,
      batchSize: 1,
      flushIntervalMs: 60_000,
      defaultConsent: false,
    });
    await pipeline.start();

    expect(pipeline.emit("button_clicked", { id: "x" })).toBeUndefined();
    await pipeline.flush();
    expect(sent).toHaveLength(0);
    expect(await store.count()).toBe(0);

    pipeline.setConsent({ analytics: true });
    pipeline.emit("button_clicked", { id: "y" });
    await pipeline.flush();
    expect(sent.length).toBeGreaterThan(0);
    pipeline.stop();
  });

  it("persists consent via config storage", async () => {
    const storage = new MemoryStorage();
    const transport: Transport = { async send() {} };
    const pipeline = new Pipeline({
      transport,
      storage,
      eventStore: new MemoryEventStore(),
      defaultConsent: true,
    });
    await pipeline.start();
    pipeline.setConsent({ analytics: false });
    expect(pipeline.getConsent()).toEqual({ analytics: false });
    expect(storage.get("consent")).toEqual({ analytics: false });
    pipeline.stop();
  });
});
