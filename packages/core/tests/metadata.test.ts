import { describe, expect, it, beforeEach } from "vitest";
import {
  METADATA_COLLECTORS,
  detectBrowser,
  getCachedMetadata,
  resetMetadataCache,
} from "../src/metadata.js";

describe("metadata", () => {
  beforeEach(() => {
    resetMetadataCache();
  });

  it("exports a stable collector allow-list", () => {
    expect(METADATA_COLLECTORS).toMatchInlineSnapshot(`
      [
        "userAgent",
        "browser",
        "viewport",
        "referrer",
        "utm",
        "language",
        "timezone",
        "path",
      ]
    `);
  });

  it("collects once and caches", () => {
    const first = getCachedMetadata(true);
    const second = getCachedMetadata(true);
    expect(first).toBe(second);
    expect(first.path).toBeDefined();
    expect(first.viewport).toBeDefined();
    expect(first.browser).toBeDefined();
  });

  it("returns empty when disabled", () => {
    expect(getCachedMetadata(false)).toEqual({});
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
