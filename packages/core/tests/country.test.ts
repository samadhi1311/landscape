import { describe, expect, it } from "vitest";
import {
  resolveCountry,
  resolveCountryFromHeaders,
  resolveCountryFromLocale,
  resolveCountryFromTimezone,
} from "../src/country.js";

describe("resolveCountryFromHeaders", () => {
  it("reads default CDN headers case-insensitively", () => {
    expect(
      resolveCountryFromHeaders({
        "CF-IPCountry": "lk",
      }),
    ).toBe("LK");
    expect(
      resolveCountryFromHeaders({
        "x-vercel-ip-country": "US",
      }),
    ).toBe("US");
  });

  it("rejects Cloudflare unknown and Tor codes", () => {
    expect(resolveCountryFromHeaders({ "cf-ipcountry": "XX" })).toBeUndefined();
    expect(resolveCountryFromHeaders({ "cf-ipcountry": "T1" })).toBeUndefined();
  });

  it("supports custom extraHeaders", () => {
    expect(
      resolveCountryFromHeaders({ "x-custom-country": "DE" }, ["X-Custom-Country"]),
    ).toBe("DE");
  });

  it("uses first array value for duplicate headers", () => {
    expect(
      resolveCountryFromHeaders({ "cf-ipcountry": ["GB", "US"] }),
    ).toBe("GB");
  });
});

describe("resolveCountryFromTimezone", () => {
  it("maps known IANA zones", () => {
    expect(resolveCountryFromTimezone("Asia/Colombo")).toBe("LK");
    expect(resolveCountryFromTimezone("America/New_York")).toBe("US");
  });

  it("returns undefined for unknown zones", () => {
    expect(resolveCountryFromTimezone("Etc/UTC")).toBeUndefined();
  });
});

describe("resolveCountryFromLocale", () => {
  it("extracts region subtag", () => {
    expect(resolveCountryFromLocale("en-LK")).toBe("LK");
    expect(resolveCountryFromLocale("en_US")).toBeUndefined();
  });

  it("returns undefined for bare language tags", () => {
    expect(resolveCountryFromLocale("en")).toBeUndefined();
  });
});

describe("resolveCountry", () => {
  it("prefers preset over headers, timezone, and locale", () => {
    expect(
      resolveCountry({
        presetCountry: "FR",
        headers: { "cf-ipcountry": "US" },
        timeZone: "Asia/Colombo",
        locale: "en-LK",
      }),
    ).toEqual({ country: "FR", source: "cdn" });
  });

  it("prefers headers over timezone and locale", () => {
    expect(
      resolveCountry({
        headers: { "cf-ipcountry": "US" },
        timeZone: "Asia/Colombo",
        locale: "en-LK",
      }),
    ).toEqual({ country: "US", source: "cdn" });
  });

  it("falls back to timezone then locale", () => {
    expect(
      resolveCountry({
        timeZone: "Asia/Colombo",
        locale: "en-LK",
      }),
    ).toEqual({ country: "LK", source: "timezone" });

    expect(resolveCountry({ locale: "en-LK" })).toEqual({
      country: "LK",
      source: "locale",
    });
  });

  it("returns unknown when no signal resolves", () => {
    expect(resolveCountry({})).toEqual({ country: undefined, source: "unknown" });
  });
});
