import { describe, expect, it, vi } from "vitest";
import { EventQueue } from "../src/queue.js";
import { Batcher } from "../src/batcher.js";
import { Pipeline } from "../src/pipeline.js";
import { MemoryEventStore, MemoryStorage } from "../src/storage/memory.js";
import type { LandscapeEvent, Transport } from "../src/types.js";
import { LandscapeClient } from "../src/index.js";
import { resetMetadataCache } from "../src/metadata.js";

function makeEvent(id: string, timestamp = Date.now()): LandscapeEvent {
  return {
    id,
    name: "test",
    properties: {},
    timestamp,
    sessionId: "s1",
    visitorId: "v1",
  };
}

describe("EventQueue", () => {
  it("persists, dedups, and evicts oldest", async () => {
    const store = new MemoryEventStore();
    const queue = new EventQueue(store, 2);
    await queue.enqueue(makeEvent("a"));
    await queue.enqueue(makeEvent("a"));
    await queue.enqueue(makeEvent("b"));
    await queue.enqueue(makeEvent("c"));
    expect(await queue.size()).toBe(2);
    const drained = await queue.drain();
    expect(drained.map((e) => e.id)).toEqual(["b", "c"]);
  });
});

describe("Batcher", () => {
  it("flushes when batch size is reached", async () => {
    const onFlush = vi.fn(async (_batch: LandscapeEvent[]) => {});
    const batcher = new Batcher(2, 60_000, onFlush);
    batcher.start();
    batcher.push(makeEvent("1"));
    batcher.push(makeEvent("2"));
    await vi.waitFor(() => expect(onFlush).toHaveBeenCalledTimes(1));
    expect(onFlush.mock.calls[0]?.[0]).toHaveLength(2);
    batcher.stop();
  });
});

describe("Pipeline", () => {
  it("emits through transport", async () => {
    const sent: LandscapeEvent[][] = [];
    const transport: Transport = {
      async send(batch) {
        sent.push(batch);
      },
    };
    const pipeline = new Pipeline({
      transport,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      collectMetadata: false,
    });
    await pipeline.start();
    pipeline.emit("button_clicked", { id: "cta" });
    await pipeline.flush();
    expect(sent.length).toBeGreaterThanOrEqual(1);
    expect(sent[0]?.[0]?.name).toBe("button_clicked");
    pipeline.stop();
  });

  it("rejects invalid events via validator", async () => {
    const sent: LandscapeEvent[][] = [];
    const onError = vi.fn();
    const pipeline = new Pipeline({
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      onError,
      collectMetadata: false,
      validator: {
        parse() {
          return { success: false, error: new Error("bad") };
        },
      },
    });
    await pipeline.start();
    expect(pipeline.emit("x")).toBeUndefined();
    await pipeline.flush();
    expect(sent).toHaveLength(0);
    expect(onError).toHaveBeenCalled();
    pipeline.stop();
  });

  it("recovers offline events on reconnect", async () => {
    const sent: LandscapeEvent[][] = [];
    let online = false;
    const transport: Transport = {
      async send(batch) {
        if (!online) throw new Error("offline");
        sent.push(batch);
      },
    };
    const store = new MemoryEventStore();
    const pipeline = new Pipeline({
      transport,
      storage: new MemoryStorage(),
      eventStore: store,
      batchSize: 1,
      flushIntervalMs: 60_000,
      collectMetadata: false,
      retryBaseMs: 10,
      retryMaxMs: 50,
    });
    await pipeline.start();
    pipeline.emit("offline_event", { n: 1 });
    await pipeline.flush().catch(() => undefined);
    expect(sent).toHaveLength(0);
    expect(await store.count()).toBeGreaterThanOrEqual(1);

    online = true;
    await pipeline.flush();
    expect(sent.length).toBeGreaterThanOrEqual(1);
    expect(await store.count()).toBe(0);
    pipeline.stop();
  });

  it("recomputes $path across navigations and applies redactPath", async () => {
    const sent: LandscapeEvent[][] = [];
    const original = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const pipeline = new Pipeline({
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      collectMetadata: true,
      redactPath: (path) => path.replace(/\/\d+(?=\/|$)/g, "/:id"),
    });
    await pipeline.start();

    history.replaceState({}, "", "/users/123");
    const first = pipeline.emit("nav_a");
    expect(first?.properties.$path).toBe("/users/:id");

    history.replaceState({}, "", "/posts/99/edit");
    const second = pipeline.emit("nav_b");
    expect(second?.properties.$path).toBe("/posts/:id/edit");

    await pipeline.flush();
    history.replaceState({}, "", original);
    pipeline.stop();
  });

  it("attaches $country from config.country", async () => {
    resetMetadataCache();
    const pipeline = new Pipeline({
      transport: { async send() {} },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      collectMetadata: true,
      country: "DE",
    });
    await pipeline.start();
    const event = pipeline.emit("geo_test");
    expect(event?.properties.$country).toBe("DE");
    expect(event?.properties.$countrySource).toBe("cdn");
    pipeline.stop();
  });
});

describe("LandscapeClient", () => {
  it("isolates plugin emit errors", async () => {
    const onError = vi.fn();
    let trackFn: ((name: string) => unknown) | undefined;
    const client = new LandscapeClient({
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      collectMetadata: false,
      autocapture: false,
      onError,
      plugins: [
        {
          name: "emit-ok",
          onInit(ctx) {
            trackFn = ctx.track;
          },
        },
      ],
      transport: {
        async send() {
          throw new Error("network");
        },
      },
      batchSize: 1,
    });
    await client.whenReady();
    expect(() => trackFn?.("ok")).not.toThrow();
    client.destroy();
  });

  it("autocaptures clicks by default", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      collectMetadata: false,
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    await client.flush();
    expect(sent.flat().some((e) => e.name === "$click")).toBe(true);
    btn.remove();
    client.destroy();
  });

  it("skips auto page view when autocapture.pageViews is false", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      collectMetadata: false,
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    await client.flush();
    expect(sent.flat().some((e) => e.name === "$pageview")).toBe(false);
    client.destroy();
  });

  it("calls onInit when registerPlugin runs after start", async () => {
    const onInit = vi.fn();
    const client = new LandscapeClient({
      autocapture: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      collectMetadata: false,
      transport: { async send() {} },
    });
    await client.whenReady();
    client.registerPlugin({ name: "late", onInit });
    expect(onInit).toHaveBeenCalledTimes(1);
    client.destroy();
  });

  it("tracks a custom event", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = new LandscapeClient({
      autocapture: false,
      collectMetadata: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    const event = client.track("checkout_completed", { plan: "pro" });
    expect(event?.name).toBe("checkout_completed");
    await client.flush();
    expect(sent.flat().some((e) => e.name === "checkout_completed")).toBe(true);
    client.destroy();
  });

  it("drops track() when consent is denied", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = new LandscapeClient({
      autocapture: false,
      collectMetadata: false,
      defaultConsent: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    expect(client.track("checkout_completed")).toBeUndefined();
    await client.flush();
    expect(sent.flat()).toHaveLength(0);
    client.destroy();
  });

  it("drops track() when validator rejects", async () => {
    const onError = vi.fn();
    const sent: LandscapeEvent[][] = [];
    const client = new LandscapeClient({
      autocapture: false,
      collectMetadata: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      onError,
      validator: {
        parse: () => ({ success: false, error: new Error("bad") }),
      },
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    expect(client.track("checkout_completed")).toBeUndefined();
    expect(onError).toHaveBeenCalled();
    await client.flush();
    expect(sent.flat().some((e) => e.name === "checkout_completed")).toBe(false);
    client.destroy();
  });
});
