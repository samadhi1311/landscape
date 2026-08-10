import { describe, expect, it, beforeEach } from "vitest";
import { IndexedDbEventStore } from "../src/storage/indexeddb.js";
import { MemoryEventStore } from "../src/storage/memory.js";
import type { LandscapeEvent } from "../src/types.js";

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

describe("IndexedDbEventStore", () => {
  beforeEach(async () => {
    const store = new IndexedDbEventStore(`landscape-test-${Math.random()}`, "events");
    await store.clear();
  });

  it("adds, lists by timestamp, and removes by id", async () => {
    const store = new IndexedDbEventStore(`landscape-test-${Math.random()}`, "events");
    await store.add([makeEvent("a", 1), makeEvent("b", 2)]);
    expect(await store.count()).toBe(2);
    const all = await store.getAll();
    expect(all.map((e) => e.id)).toEqual(["a", "b"]);
    await store.removeByIds(["a"]);
    expect((await store.getAll()).map((e) => e.id)).toEqual(["b"]);
  });

  it("falls back to memory when indexedDB open fails", async () => {
    const original = globalThis.indexedDB;
    // @ts-expect-error force unavailable
    globalThis.indexedDB = undefined;
    const store = new IndexedDbEventStore();
    await store.add([makeEvent("m1")]);
    expect(await store.count()).toBe(1);
    globalThis.indexedDB = original;
  });
});

describe("MemoryEventStore", () => {
  it("dedups by id", async () => {
    const store = new MemoryEventStore();
    await store.add([makeEvent("x"), makeEvent("x"), makeEvent("y")]);
    expect(await store.count()).toBe(2);
  });
});
