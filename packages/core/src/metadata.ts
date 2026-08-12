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
  "path",
] as const;

export type MetadataCollectorName = (typeof METADATA_COLLECTORS)[number];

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
}

/** Navigation-dependent fields — recomputed on every emit. */
export interface DynamicMetadata {
  path?: string;
  referrer?: string;
  utm?: Record<string, string>;
}

type Nav = Navigator & { brave?: object; maxTouchPoints?: number };

let cache: CachedMetadata | null = null;

/** Collect static metadata once and cache (PRD §15.2). */
export function getCachedMetadata(enabled = true): CachedMetadata {
  if (!enabled) return {};
  if (cache) return cache;
  cache = collectStatic();
  return cache;
}

/** Fresh path / referrer / utm for the current navigation. */
export function getDynamicMeta(
  enabled = true,
  redactPath?: PathRedactor,
): DynamicMetadata {
  if (!enabled) return {};
  if (typeof window === "undefined") return {};

  const meta: DynamicMetadata = {};

  if (typeof document !== "undefined") {
    meta.referrer = document.referrer || undefined;
  }

  if (typeof location !== "undefined") {
    const raw = location.pathname;
    meta.path = redactPath ? redactPath(raw) : raw;
    meta.utm = collectUtm(location.search);
  }

  return meta;
}

export function resetMetadataCache(): void {
  cache = null;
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

function collectStatic(): CachedMetadata {
  if (typeof window === "undefined") return {};

  const meta: CachedMetadata = {};
  if (typeof navigator !== "undefined") {
    const nav = navigator as Nav;
    meta.userAgent = nav.userAgent;
    meta.language = nav.language;
    meta.browser = detectBrowser(nav);
    meta.deviceCategory = detectDeviceCategory(nav);
  }

  meta.viewport = { width: window.innerWidth, height: window.innerHeight };

  if (typeof screen !== "undefined") {
    meta.screen = { width: screen.width, height: screen.height };
  }

  try {
    meta.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* ignore */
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
