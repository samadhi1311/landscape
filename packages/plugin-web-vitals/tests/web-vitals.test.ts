import { describe, expect, it, vi, beforeEach } from "vitest";
import type { PluginContext } from "@hyperreal/landscape-core";

const onCLS = vi.fn();
const onLCP = vi.fn();
const onINP = vi.fn();
const onFCP = vi.fn();
const onTTFB = vi.fn();

vi.mock("web-vitals", () => ({
  onCLS: (...args: unknown[]) => onCLS(...args),
  onLCP: (...args: unknown[]) => onLCP(...args),
  onINP: (...args: unknown[]) => onINP(...args),
  onFCP: (...args: unknown[]) => onFCP(...args),
  onTTFB: (...args: unknown[]) => onTTFB(...args),
}));

describe("webVitalsPlugin", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
  });

  it("registers all five metrics and tracks on callback", async () => {
    const { webVitalsPlugin } = await import("../src/index.js");
    const track = vi.fn();
    const ctx: PluginContext = {
      track,
      getConsent: () => ({ analytics: true }),
    };

    const plugin = webVitalsPlugin();
    plugin.onInit?.(ctx);

    expect(onCLS).toHaveBeenCalledOnce();
    expect(onLCP).toHaveBeenCalledOnce();
    expect(onINP).toHaveBeenCalledOnce();
    expect(onFCP).toHaveBeenCalledOnce();
    expect(onTTFB).toHaveBeenCalledOnce();

    const report = onCLS.mock.calls[0]?.[0] as (metric: {
      name: string;
      value: number;
      rating: string;
      id: string;
    }) => void;

    report({ name: "CLS", value: 0.05, rating: "good", id: "v1" });
    expect(track).toHaveBeenCalledWith("web_vital", {
      name: "CLS",
      value: 0.05,
      rating: "good",
      id: "v1",
    });
  });

  it("applies eventPrefix", async () => {
    const { webVitalsPlugin } = await import("../src/index.js");
    const track = vi.fn();
    const plugin = webVitalsPlugin({ eventPrefix: "$" });
    plugin.onInit?.({
      track,
      getConsent: () => ({ analytics: true }),
    });

    const report = onLCP.mock.calls[0]?.[0] as (metric: {
      name: string;
      value: number;
      rating: string;
      id: string;
    }) => void;
    report({ name: "LCP", value: 1200, rating: "good", id: "v2" });
    expect(track).toHaveBeenCalledWith("$web_vital", expect.objectContaining({ name: "LCP" }));
  });

  it("is a no-op when window is undefined", async () => {
    const original = globalThis.window;
    // @ts-expect-error force SSR
    delete globalThis.window;

    const { webVitalsPlugin } = await import("../src/index.js");
    const track = vi.fn();
    webVitalsPlugin().onInit?.({
      track,
      getConsent: () => ({ analytics: true }),
    });

    expect(onCLS).not.toHaveBeenCalled();
    expect(track).not.toHaveBeenCalled();

    globalThis.window = original;
  });
});
