import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfigStorage } from "../src/config-storage.js";

function makeThrowingStorage(): Storage {
  return {
    get length() {
      return 0;
    },
    clear() {},
    getItem() {
      throw new Error("blocked");
    },
    key() {
      return null;
    },
    removeItem() {
      throw new Error("blocked");
    },
    setItem() {
      throw new Error("blocked");
    },
  };
}

function makeMemoryLikeStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("ConfigStorage degrade", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses localStorage when available", () => {
    const local = makeMemoryLikeStorage();
    vi.stubGlobal("localStorage", local);
    vi.stubGlobal("sessionStorage", makeMemoryLikeStorage());

    const store = new ConfigStorage("t:");
    store.set("k", { v: 1 });
    expect(store.get("k")).toEqual({ v: 1 });
    expect(local.getItem("t:k")).toBe(JSON.stringify({ v: 1 }));
  });

  it("falls back to sessionStorage when localStorage is blocked", () => {
    const session = makeMemoryLikeStorage();
    vi.stubGlobal("localStorage", makeThrowingStorage());
    vi.stubGlobal("sessionStorage", session);

    const store = new ConfigStorage("t:");
    store.set("k", { v: 2 });
    expect(store.get("k")).toEqual({ v: 2 });
    expect(session.getItem("t:k")).toBe(JSON.stringify({ v: 2 }));
  });

  it("falls back to memory when both storages are blocked", () => {
    vi.stubGlobal("localStorage", makeThrowingStorage());
    vi.stubGlobal("sessionStorage", makeThrowingStorage());

    const store = new ConfigStorage("t:");
    store.set("k", { v: 3 });
    expect(store.get("k")).toEqual({ v: 3 });
    store.remove("k");
    expect(store.get("k")).toBeNull();
  });
});
