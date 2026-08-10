/** Privacy allow-list — snapshot-tested so collectors never silently grow (PRD §16). */
export const METADATA_COLLECTORS = [
  "userAgent",
  "viewport",
  "referrer",
  "utm",
  "language",
  "timezone",
  "path",
] as const;

export type MetadataCollectorName = (typeof METADATA_COLLECTORS)[number];

export interface CachedMetadata {
  userAgent?: string;
  viewport?: { width: number; height: number };
  referrer?: string;
  utm?: Record<string, string>;
  language?: string;
  timezone?: string;
  path?: string;
}

let cache: CachedMetadata | null = null;

/** Collect metadata once and cache (PRD §15.2). */
export function getCachedMetadata(enabled = true): CachedMetadata {
  if (!enabled) return {};
  if (cache) return cache;
  cache = collect();
  return cache;
}

export function resetMetadataCache(): void {
  cache = null;
}

function collect(): CachedMetadata {
  if (typeof window === "undefined") return {};

  const meta: CachedMetadata = {};

  if (typeof navigator !== "undefined") {
    meta.userAgent = navigator.userAgent;
    meta.language = navigator.language;
  }

  meta.viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
  };

  if (typeof document !== "undefined") {
    meta.referrer = document.referrer || undefined;
  }

  if (typeof location !== "undefined") {
    meta.path = location.pathname;
    meta.utm = collectUtm(location.search);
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
