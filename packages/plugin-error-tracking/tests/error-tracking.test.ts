import { describe, expect, it, vi } from "vitest";
import type { PluginContext } from "@hyperreal/landscape-core";
import { errorTrackingPlugin } from "../src/index.js";

describe("errorTrackingPlugin", () => {
  it("tracks window error events", () => {
    const track = vi.fn();
    const ctx: PluginContext = {
      track,
      getConsent: () => ({ analytics: true }),
    };

    errorTrackingPlugin().onInit?.(ctx);

    const event = new ErrorEvent("error", {
      message: "boom",
      filename: "app.js",
      lineno: 10,
      colno: 5,
      error: new Error("boom"),
    });
    window.dispatchEvent(event);

    expect(track).toHaveBeenCalledWith(
      "$error",
      expect.objectContaining({
        message: "boom",
        filename: "app.js",
        lineno: 10,
        colno: 5,
      }),
    );
  });

  it("tracks unhandledrejection events", () => {
    const track = vi.fn();
    errorTrackingPlugin().onInit?.({
      track,
      getConsent: () => ({ analytics: true }),
    });

    const event = new Event("unhandledrejection") as PromiseRejectionEvent;
    Object.defineProperty(event, "reason", { value: new Error("rejected") });
    window.dispatchEvent(event);

    expect(track).toHaveBeenCalledWith(
      "$unhandled_rejection",
      expect.objectContaining({ reason: "rejected" }),
    );
  });

  it("is a no-op when window is undefined", async () => {
    const original = globalThis.window;
    // @ts-expect-error force SSR
    delete globalThis.window;

    vi.resetModules();
    const { errorTrackingPlugin: fresh } = await import("../src/index.js");
    const track = vi.fn();
    fresh().onInit?.({
      track,
      getConsent: () => ({ analytics: true }),
    });
    expect(track).not.toHaveBeenCalled();

    globalThis.window = original;
  });
});
