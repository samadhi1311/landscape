import { describe, expect, it, beforeEach } from "vitest";
import {
  METADATA_COLLECTORS,
  detectBrowser,
  detectDeviceCategory,
  getCachedMetadata,
  getDynamicMeta,
  resetMetadataCache,
} from "../src/metadata.js";
import {
  combineRedactors,
  redactNumericSegments,
  redactUuidSegments,
} from "../src/path-redaction.js";

describe("metadata", () => {
  beforeEach(() => {
    resetMetadataCache();
  });

  it("exports a stable collector allow-list", () => {
    expect(METADATA_COLLECTORS).toMatchInlineSnapshot(`
      [
        "userAgent",
        "browser",
        "deviceCategory",
        "viewport",
        "screen",
        "referrer",
        "utm",
        "language",
        "timezone",
        "country",
        "path",
      ]
    `);
  });

  it("collects once and caches static fields", () => {
    const first = getCachedMetadata(true);
    const second = getCachedMetadata(true);
    expect(first).toBe(second);
    expect(first.$viewportWidth).toBeDefined();
    expect(first.$browser).toBeDefined();
    expect(first.$deviceCategory).toBeDefined();
    expect(first.$screenWidth).toBeDefined();
  });

  it("includes country when presetCountry is supplied", () => {
    resetMetadataCache();
    const meta = getCachedMetadata(true, "LK");
    expect(meta.$country).toBe("LK");
    expect(meta.$countrySource).toBe("cdn");
  });

  it("returns empty when disabled", () => {
    expect(getCachedMetadata(false)).toEqual({});
    expect(getDynamicMeta(false)).toEqual({});
  });

  it("honors per-collector toggles", () => {
    const meta = getCachedMetadata({ browser: false, viewport: false });
    expect(meta.$browser).toBeUndefined();
    expect(meta.$viewportWidth).toBeUndefined();
    expect(meta.$deviceCategory).toBeDefined();
    expect(meta.$userAgent).toBeDefined();

    const original = window.location.pathname;
    history.replaceState({}, "", "/only-path");
    Object.defineProperty(document, "referrer", {
      configurable: true,
      value: "https://example.com/",
    });
    const dynamic = getDynamicMeta({ path: false, referrer: true });
    expect(dynamic.$path).toBeUndefined();
    expect(dynamic.$referrer).toBe("https://example.com/");
    history.replaceState({}, "", original);
  });

  it("recomputes dynamic path on each call", () => {
    const original = window.location.pathname;
    history.replaceState({}, "", "/first");
    expect(getDynamicMeta(true).$path).toBe("/first");
    history.replaceState({}, "", "/second");
    expect(getDynamicMeta(true).$path).toBe("/second");
    history.replaceState({}, "", original);
  });

  it("applies redactPath to dynamic path", () => {
    const original = window.location.pathname;
    history.replaceState({}, "", "/users/123");
    expect(getDynamicMeta(true, redactNumericSegments).$path).toBe("/users/:id");
    history.replaceState({}, "", original);
  });
});

describe("detectBrowser", () => {
  it("detects Brave via navigator.brave even when UA looks like Chrome", () => {
    expect(
      detectBrowser({
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36",
        brave: {},
      } as Navigator & { brave: object }),
    ).toBe("brave");
  });

  it("detects Edge from Edg/ UA token", () => {
    expect(
      detectBrowser({
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0",
      } as Navigator),
    ).toBe("edge");
  });

  it("detects Chrome from plain Chrome UA", () => {
    expect(
      detectBrowser({
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
      } as Navigator),
    ).toBe("chrome");
  });

  it("detects Firefox, Safari, and Opera from UA", () => {
    expect(
      detectBrowser({
        userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
      } as Navigator),
    ).toBe("firefox");
    expect(
      detectBrowser({
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
      } as Navigator),
    ).toBe("safari");
    expect(
      detectBrowser({
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/106.0.0.0",
      } as Navigator),
    ).toBe("opera");
  });
});

describe("detectDeviceCategory", () => {
  it("detects mobile from iPhone and Android Mobile UAs", () => {
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      } as Navigator),
    ).toBe("mobile");
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      } as Navigator),
    ).toBe("mobile");
  });

  it("detects tablet from iPad, Android tablet, and iPadOS spoofed Mac", () => {
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      } as Navigator),
    ).toBe("tablet");
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (Linux; Android 13; SM-X900) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      } as Navigator),
    ).toBe("tablet");
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
        maxTouchPoints: 5,
      } as Navigator),
    ).toBe("tablet");
  });

  it("detects desktop from plain desktop UAs", () => {
    expect(
      detectDeviceCategory({
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36",
      } as Navigator),
    ).toBe("desktop");
    expect(
      detectDeviceCategory({
        userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0",
        maxTouchPoints: 0,
      } as Navigator),
    ).toBe("desktop");
  });
});

describe("path redaction", () => {
  it("redacts numeric path segments", () => {
    expect(redactNumericSegments("/users/123/orders/456")).toBe("/users/:id/orders/:id");
    expect(redactNumericSegments("/about")).toBe("/about");
  });

  it("redacts UUID path segments", () => {
    expect(
      redactUuidSegments("/users/550e8400-e29b-41d4-a716-446655440000/profile"),
    ).toBe("/users/:id/profile");
  });

  it("combines redactors", () => {
    const redact = combineRedactors(redactNumericSegments, redactUuidSegments);
    expect(redact("/users/42/items/550e8400-e29b-41d4-a716-446655440000")).toBe(
      "/users/:id/items/:id",
    );
  });
});
