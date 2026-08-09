import { describe, expect, it, vi } from "vitest";
import { EventQueue } from "../src/queue.js";
import { Batcher } from "../src/batcher.js";
import { Pipeline } from "../src/pipeline.js";
import { MemoryStorage } from "../src/storage/memory.js";
import type { LandscapeEvent, Transport } from "../src/types.js";
import { LandscapeClient } from "../src/index.js";

function makeEvent(id: string): LandscapeEvent {
  return {
    id,
    name: "test",
    properties: {},
    timestamp: Date.now(),
    sessionId: "s1",
    visitorId: "v1",
  };
}

describe("EventQueue", () => {
  it("persists, dedups, and evicts oldest", () => {
    const storage = new MemoryStorage();
    const queue = new EventQueue(storage, 2);
    queue.enqueue(makeEvent("a"));
    queue.enqueue(makeEvent("a"));
    queue.enqueue(makeEvent("b"));
    queue.enqueue(makeEvent("c"));
    expect(queue.size()).toBe(2);
    expect(queue.peek().map((e) => e.id)).toEqual(["b", "c"]);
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
      batchSize: 1,
      flushIntervalMs: 60_000,
    });
    pipeline.start();
    pipeline.emit("button_clicked", { id: "cta" });
    await pipeline.flush();
    expect(sent).toHaveLength(1);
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
      batchSize: 1,
      onError,
      validator: {
        parse() {
          return { success: false, error: new Error("bad") };
        },
      },
    });
    pipeline.start();
    expect(pipeline.emit("x")).toBeUndefined();
    await pipeline.flush();
    expect(sent).toHaveLength(0);
    expect(onError).toHaveBeenCalled();
    pipeline.stop();
  });
});

describe("LandscapeClient", () => {
  it("isolates track errors", () => {
    const onError = vi.fn();
    const client = new LandscapeClient({
      autoPageViews: false,
      storage: new MemoryStorage(),
      onError,
      transport: {
        async send() {
          throw new Error("network");
        },
      },
      batchSize: 1,
    });
    expect(() => client.track("ok")).not.toThrow();
    client.destroy();
  });
});
