import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  HttpTransport,
  splitBatchContext,
  STATIC_CONTEXT_KEYS,
} from "../src/transport/http.js";
import type { LandscapeEvent } from "../src/types.js";

function makeEvent(
  id: string,
  properties: LandscapeEvent["properties"] = {},
): LandscapeEvent {
  return {
    id,
    name: "test",
    properties,
    timestamp: Date.now(),
    sessionId: "s1",
    visitorId: "v1",
  };
}

const staticMeta = {
  $userAgent: "Mozilla/5.0",
  $browser: "chrome",
  $deviceCategory: "desktop",
  $language: "en-US",
  $timezone: "America/New_York",
  $country: "US",
  $countrySource: "timezone",
  $viewportWidth: 1280,
  $viewportHeight: 720,
  $screenWidth: 1920,
  $screenHeight: 1080,
};

describe("splitBatchContext", () => {
  it("hoists identical static metadata into context", () => {
    const batch = [
      makeEvent("a", { ...staticMeta, $path: "/a", button: "cta" }),
      makeEvent("b", { ...staticMeta, $path: "/b", button: "nav" }),
    ];

    const { events, context } = splitBatchContext(batch);

    expect(context).toEqual(staticMeta);
    for (const key of STATIC_CONTEXT_KEYS) {
      expect(events[0]?.properties[key]).toBeUndefined();
      expect(events[1]?.properties[key]).toBeUndefined();
    }
    expect(events[0]?.properties).toEqual({ $path: "/a", button: "cta" });
    expect(events[1]?.properties).toEqual({ $path: "/b", button: "nav" });
    // Original batch must not be mutated (queue/retry still owns it).
    expect(batch[0]?.properties.$browser).toBe("chrome");
  });

  it("keeps mismatched keys per-event while still hoisting the rest", () => {
    const batch = [
      makeEvent("a", { ...staticMeta }),
      makeEvent("b", { ...staticMeta, $viewportWidth: 800 }),
    ];

    const { events, context } = splitBatchContext(batch);

    expect(context?.$viewportWidth).toBeUndefined();
    expect(context?.$browser).toBe("chrome");
    expect(events[0]?.properties.$viewportWidth).toBe(1280);
    expect(events[1]?.properties.$viewportWidth).toBe(800);
    expect(events[0]?.properties.$browser).toBeUndefined();
  });

  it("omits context when nothing can be hoisted", () => {
    const batch = [
      makeEvent("a", { $browser: "chrome", $path: "/a" }),
      makeEvent("b", { $browser: "firefox", $path: "/b" }),
    ];

    const result = splitBatchContext(batch);

    expect(result.context).toBeUndefined();
    expect(result.events).toBe(batch);
  });

  it("returns empty envelope for empty batch", () => {
    expect(splitBatchContext([])).toEqual({ events: [] });
  });

  it("hoists from a single-event batch", () => {
    const batch = [makeEvent("a", { ...staticMeta, $path: "/" })];
    const { events, context } = splitBatchContext(batch);
    expect(context).toEqual(staticMeta);
    expect(events[0]?.properties).toEqual({ $path: "/" });
  });
});

describe("HttpTransport", () => {
  const endpoint = "https://example.test/events";
  let fetchMock: ReturnType<typeof vi.fn>;
  let sendBeaconMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn(async () => new Response(null, { status: 202 }));
    sendBeaconMock = vi.fn(() => true);
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("navigator", { sendBeacon: sendBeaconMock });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sendBeacon receives { events, context } envelope", async () => {
    const transport = new HttpTransport(endpoint);
    const batch = [
      makeEvent("a", { ...staticMeta, $path: "/a" }),
      makeEvent("b", { ...staticMeta, $path: "/b" }),
    ];

    await transport.send(batch);

    expect(sendBeaconMock).toHaveBeenCalledTimes(1);
    const blob = sendBeaconMock.mock.calls[0]?.[1] as Blob;
    expect(blob).toBeInstanceOf(Blob);
    const parsed = JSON.parse(await blob.text()) as {
      events: LandscapeEvent[];
      context?: Record<string, unknown>;
    };
    expect(parsed.context?.$browser).toBe("chrome");
    expect(parsed.events).toHaveLength(2);
    expect(parsed.events[0]?.properties.$browser).toBeUndefined();
    expect(parsed.events[0]?.properties.$path).toBe("/a");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falls back to fetch with the same envelope when sendBeacon fails", async () => {
    sendBeaconMock.mockReturnValue(false);
    const transport = new HttpTransport(endpoint);
    const batch = [makeEvent("a", { ...staticMeta })];

    await transport.send(batch);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const parsed = JSON.parse(String(init.body)) as {
      events: LandscapeEvent[];
      context?: Record<string, unknown>;
    };
    expect(parsed.context?.$browser).toBe("chrome");
    expect(parsed.events[0]?.properties.$browser).toBeUndefined();
    expect(init.keepalive).toBe(true);
  });
});
