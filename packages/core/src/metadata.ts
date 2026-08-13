import type { CountrySource } from "./country.js";
import { resolveCountry } from "./country.js";
import type { PathRedactor } from "./path-redaction.js";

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

/** Static fields — collected once per page load (PRD §15.2). */
export interface CachedMetadata {
  userAgent?: string;
  browser?: BrowserName;
  deviceCategory?: DeviceCategory;
  viewport?: { width: number; height: number };
  screen?: { width: number; height: number };
  language?: string;
  timezone?: string;
  country?: string;
  countrySource?: CountrySource;
}

/** Navigation-dependent fields — recomputed on every emit. */
export interface DynamicMetadata {
  path?: string;
  referrer?: string;
  utm?: Record<string, string>;
}

type Nav = Navigator & { brave?: object; maxTouchPoints?: number };

let cache: CachedMetadata | null = null;
let cacheKey: string | undefined;

export function isCollectorEnabled(
  config: CollectMetadataConfig | undefined,
  name: MetadataCollectorName,
): boolean {
  if (config === false) return false;
  if (config === true || config === undefined) return true;
  return config[name] !== false;
}

function collectorCacheKey(
  config: CollectMetadataConfig | undefined,
  presetCountry?: string,
): string {
  return `${JSON.stringify(config ?? true)}:${presetCountry ?? ""}`;
}

/** Collect static metadata once and cache (PRD §15.2). */
export function getCachedMetadata(
  config: CollectMetadataConfig = true,
  presetCountry?: string,
): CachedMetadata {
  if (config === false) return {};
  const key = collectorCacheKey(config, presetCountry);
  if (cache && cacheKey === key) return cache;
  cacheKey = key;
  cache = collectStatic(config, presetCountry);
  return cache;
}

/** Fresh path / referrer / utm for the current navigation. */
export function getDynamicMeta(
  config: CollectMetadataConfig = true,
  redactPath?: PathRedactor,
): DynamicMetadata {
  if (config === false) return {};
  if (typeof window === "undefined") return {};

  const meta: DynamicMetadata = {};

  if (isCollectorEnabled(config, "referrer") && typeof document !== "undefined") {
    meta.referrer = document.referrer || undefined;
  }

  if (typeof location !== "undefined") {
    if (isCollectorEnabled(config, "path")) {
      const raw = location.pathname;
      meta.path = redactPath ? redactPath(raw) : raw;
    }
    if (isCollectorEnabled(config, "utm")) {
      meta.utm = collectUtm(location.search);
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
): CachedMetadata {
  if (typeof window === "undefined") return {};

  const meta: CachedMetadata = {};
  if (typeof navigator !== "undefined") {
    const nav = navigator as Nav;
    if (isCollectorEnabled(config, "userAgent")) meta.userAgent = nav.userAgent;
    if (isCollectorEnabled(config, "language")) meta.language = nav.language;
    if (isCollectorEnabled(config, "browser")) meta.browser = detectBrowser(nav);
    if (isCollectorEnabled(config, "deviceCategory")) {
      meta.deviceCategory = detectDeviceCategory(nav);
    }
  }

  if (isCollectorEnabled(config, "viewport")) {
    meta.viewport = { width: window.innerWidth, height: window.innerHeight };
  }

  if (isCollectorEnabled(config, "screen") && typeof screen !== "undefined") {
    meta.screen = { width: screen.width, height: screen.height };
  }

  if (isCollectorEnabled(config, "timezone")) {
    try {
      meta.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      /* ignore */
    }
  }

  if (isCollectorEnabled(config, "country")) {
    const { country, source } = resolveCountry({
      presetCountry,
      timeZone: meta.timezone,
      locale: meta.language,
    });
    if (country) {
      meta.country = country;
      meta.countrySource = source;
    }
  }

  return meta;
}

function collectUtm(search: string): Record<string, string> | undefined {
  const params = new URLSearchParams(search);
  const utm: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
    const value = params.get(key);
    if (value) utm[key] = value;
  }
  return Object.keys(utm).length > 0 ? utm : undefined;
}
