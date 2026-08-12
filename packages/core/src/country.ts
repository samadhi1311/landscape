export type CountrySource = "cdn" | "timezone" | "locale" | "unknown";

export interface CountryResult {
  country?: string;
  source: CountrySource;
}

export type HeaderLookup = Record<string, string | string[] | undefined>;

const CDN_HEADERS = "cf-ipcountry,x-vercel-ip-country,cloudfront-viewer-country,fastly-geo-country-code";
const TZ_DATA =
  "Africa/Cairo/EG,Africa/Johannesburg/ZA,America/Chicago/US,America/Los_Angeles/US,America/New_York/US,America/Sao_Paulo/BR,America/Toronto/CA,Asia/Colombo/LK,Asia/Dubai/AE,Asia/Kolkata/IN,Asia/Seoul/KR,Asia/Shanghai/CN,Asia/Singapore/SG,Asia/Tokyo/JP,Australia/Sydney/AU,Europe/Berlin/DE,Europe/London/GB,Europe/Paris/FR,Pacific/Auckland/NZ";

let tzMap: Record<string, string> | undefined;

function norm(value?: string | null): string | undefined {
  if (!value) return undefined;
  const code = value.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") return undefined;
  return code;
}

function tzLookup(): Record<string, string> {
  if (tzMap) return tzMap;
  tzMap = {};
  for (const e of TZ_DATA.split(",")) {
    const i = e.lastIndexOf("/");
    if (i > 0) tzMap[e.slice(0, i)] = e.slice(i + 1);
  }
  return tzMap;
}

export function resolveCountryFromHeaders(
  headers: HeaderLookup,
  extraHeaders: string[] = [],
): string | undefined {
  for (const name of CDN_HEADERS.split(",")) {
    const country = headerValue(headers, name);
    if (country) return country;
  }
  for (const h of extraHeaders) {
    const country = headerValue(headers, h.toLowerCase());
    if (country) return country;
  }
  return undefined;
}

function headerValue(headers: HeaderLookup, name: string): string | undefined {
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() !== name) continue;
    return norm(Array.isArray(v) ? v[0] : v);
  }
  return undefined;
}

export function resolveCountryFromTimezone(timeZone?: string): string | undefined {
  return timeZone ? tzLookup()[timeZone] : undefined;
}

export function resolveCountryFromLocale(locale?: string): string | undefined {
  if (!locale) return undefined;
  const m = /^[a-zA-Z]{2,3}-([a-zA-Z]{2})(?:[-_].*)?$/.exec(locale);
  return m ? norm(m[1]) : undefined;
}

export interface ResolveCountryOptions {
  presetCountry?: string;
  headers?: HeaderLookup;
  extraHeaders?: string[];
  timeZone?: string;
  locale?: string;
}

export function resolveCountry(options: ResolveCountryOptions = {}): CountryResult {
  const preset = norm(options.presetCountry);
  if (preset) return { country: preset, source: "cdn" };

  const fromHeaders = options.headers
    ? resolveCountryFromHeaders(options.headers, options.extraHeaders)
    : undefined;
  if (fromHeaders) return { country: fromHeaders, source: "cdn" };

  const fromTimezone = resolveCountryFromTimezone(options.timeZone);
  if (fromTimezone) return { country: fromTimezone, source: "timezone" };

  const fromLocale = resolveCountryFromLocale(options.locale);
  if (fromLocale) return { country: fromLocale, source: "locale" };

  return { country: undefined, source: "unknown" };
}
