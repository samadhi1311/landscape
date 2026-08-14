import { resolveCountry } from "./country.js";
import { isEnabled } from "./enabled.js";
import type { PathRedactor } from "./path-redaction.js";
import type { EventProperties } from "./types.js";

/** Privacy allow-list — snapshot-tested so collectors never silently grow (PRD §16). */
export const METADATA_COLLECTORS = [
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
] as const;

export type MetadataCollectorName = (typeof METADATA_COLLECTORS)[number];

/** Global on/off, or per-collector map (omitted keys default to enabled). */
export type CollectMetadataConfig =
  | boolean
  | Partial<Record<MetadataCollectorName, boolean>>;

export type BrowserName =
  | "brave"
  | "edge"
  | "opera"
  | "chrome"
  | "firefox"
  | "safari"
  | "unknown";

export type DeviceCategory = "mobile" | "tablet" | "desktop";

type Nav = Navigator & { brave?: object; maxTouchPoints?: number };

let cache: EventProperties | null = null;
let cacheKey: string | undefined;

function on(config: CollectMetadataConfig | undefined, name: MetadataCollectorName): boolean {
  return isEnabled(config, name);
}

function collectorCacheKey(
  config: CollectMetadataConfig | undefined,
  presetCountry?: string,
): string {
  return `${JSON.stringify(config ?? true)}:${presetCountry ?? ""}`;
}

/** Collect static metadata once and cache (PRD §15.2). Keys are `$`-prefixed. */
export function getCachedMetadata(
  config: CollectMetadataConfig = true,
  presetCountry?: string,
): EventProperties {
  if (config === false) return {};
  const key = collectorCacheKey(config, presetCountry);
  if (cache && cacheKey === key) return cache;
  cacheKey = key;
  cache = collectStatic(config, presetCountry);
  return cache;
}

/** Fresh `$path` / `$referrer` / `$utm_*` for the current navigation. */
export function getDynamicMeta(
  config: CollectMetadataConfig = true,
  redactPath?: PathRedactor,
): EventProperties {
  if (config === false || typeof window === "undefined") return {};

  const meta: EventProperties = {};

  if (on(config, "referrer") && typeof document !== "undefined" && document.referrer) {
    meta.$referrer = document.referrer;
  }

  if (typeof location !== "undefined") {
    if (on(config, "path")) {
      const raw = location.pathname;
      meta.$path = redactPath ? redactPath(raw) : raw;
    }
    if (on(config, "utm")) {
      const params = new URLSearchParams(location.search);
      for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
        const value = params.get(key);
        if (value) meta[`$${key}`] = value;
      }
    }
  }

  return meta;
}

export function resetMetadataCache(): void {
  cache = null;
  cacheKey = undefined;
}

/** Brave via `navigator.brave`; else UA tokens. Exported for tests. */
export function detectBrowser(nav: Nav): BrowserName {
  if (nav.brave) return "brave";
  const ua = nav.userAgent;
  if (/Edg\//.test(ua)) return "edge";
  if (/OPR\//.test(ua)) return "opera";
  if (/Firefox\//.test(ua)) return "firefox";
  if (/Chrome\//.test(ua)) return "chrome";
  if (/Safari\//.test(ua)) return "safari";
  return "unknown";
}

/** Mobile / tablet / desktop from UA + touch points. Exported for tests. */
export function detectDeviceCategory(nav: Nav): DeviceCategory {
  const ua = nav.userAgent;
  const isIPadOS = /Macintosh/.test(ua) && (nav.maxTouchPoints ?? 0) > 1;
  if (/iPad/.test(ua) || isIPadOS || (/Android/.test(ua) && !/Mobile/.test(ua))) {
    return "tablet";
  }
  if (/Mobi|iPhone|iPod|Android/.test(ua)) return "mobile";
  return "desktop";
}

function collectStatic(
  config: CollectMetadataConfig,
  presetCountry?: string,
): EventProperties {
  if (typeof window === "undefined") return {};

  const meta: EventProperties = {};
  let language: string | undefined;
  let timezone: string | undefined;

  if (typeof navigator !== "undefined") {
    const nav = navigator as Nav;
    if (on(config, "userAgent")) meta.$userAgent = nav.userAgent;
    if (on(config, "language")) {
      language = nav.language;
      meta.$language = language;
    }
    if (on(config, "browser")) meta.$browser = detectBrowser(nav);
    if (on(config, "deviceCategory")) meta.$deviceCategory = detectDeviceCategory(nav);
  }

  if (on(config, "viewport")) {
    meta.$viewportWidth = window.innerWidth;
    meta.$viewportHeight = window.innerHeight;
  }

  if (on(config, "screen") && typeof screen !== "undefined") {
    meta.$screenWidth = screen.width;
    meta.$screenHeight = screen.height;
  }

  if (on(config, "timezone")) {
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (timezone) meta.$timezone = timezone;
    } catch {
      /* ignore */
    }
  }

  if (on(config, "country")) {
    const { country, source } = resolveCountry({
      presetCountry,
      timeZone: timezone,
      locale: language,
    });
    if (country) {
      meta.$country = country;
      meta.$countrySource = source;
    }
  }

  return meta;
}
