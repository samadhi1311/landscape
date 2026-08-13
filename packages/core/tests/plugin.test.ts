import { describe, expect, it, vi } from "vitest";
import { PluginHost } from "../src/plugin.js";
import type { LandscapeEvent, Plugin } from "../src/types.js";

function makeEvent(name = "x"): LandscapeEvent {
  return {
    id: "1",
    name,
    properties: {},
    timestamp: Date.now(),
    sessionId: "s",
    visitorId: "v",
  };
}

describe("PluginHost", () => {
  it("runs lifecycle hooks", () => {
    const calls: string[] = [];
    const plugin: Plugin = {
      name: "test",
      onInit: () => calls.push("init"),
      onBeforeTrack: (e) => {
        calls.push("before");
        return e;
      },
      onAfterTrack: () => calls.push("after"),
      onFlush: () => calls.push("flush"),
    };
    const host = new PluginHost();
    host.register(plugin);
    host.onInit({
      track: () => undefined,
      getConsent: () => ({ analytics: true }),
    });
    host.onBeforeTrack(makeEvent());
    host.onAfterTrack(makeEvent());
    host.onFlush([makeEvent()]);
    expect(calls).toEqual(["init", "before", "after", "flush"]);
  });

  it("circuit-breaks after consecutive failures", () => {
    const onError = vi.fn();
    let runs = 0;
    const plugin: Plugin = {
      name: "flaky",
      onAfterTrack: () => {
        runs += 1;
        throw new Error("boom");
      },
    };
    const host = new PluginHost(3, onError);
    host.register(plugin);
    host.onAfterTrack(makeEvent());
    host.onAfterTrack(makeEvent());
    host.onAfterTrack(makeEvent());
    host.onAfterTrack(makeEvent());
    expect(runs).toBe(3);
    expect(onError).toHaveBeenCalledTimes(3);
  });

  it("drops event when onBeforeTrack returns null", () => {
    const host = new PluginHost();
    host.register({
      name: "drop",
      onBeforeTrack: () => null,
    });
    expect(host.onBeforeTrack(makeEvent())).toBeNull();
  });

  it("initOne runs onInit for a single plugin", () => {
    const a: Plugin = { name: "a", onInit: vi.fn() };
    const b: Plugin = { name: "b", onInit: vi.fn() };
    const host = new PluginHost();
    host.register(a);
    host.register(b);
    const ctx = {
      track: () => undefined,
      getConsent: () => ({ analytics: true }),
    };
    host.initOne(b, ctx);
    expect(a.onInit).not.toHaveBeenCalled();
    expect(b.onInit).toHaveBeenCalledWith(ctx);
  });
});
