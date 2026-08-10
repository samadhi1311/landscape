import { describe, expect, it, beforeEach } from "vitest";
import {
  METADATA_COLLECTORS,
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
  });

  it("returns empty when disabled", () => {
    expect(getCachedMetadata(false)).toEqual({});
  });
});
