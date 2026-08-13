import type { PathRedactor } from "../path-redaction.js";
import type { EventProperties } from "../types.js";
import { startClicks } from "./clicks.js";
import { startForms } from "./forms.js";
import { createRageDetector } from "./rage-click.js";
import { startScroll } from "./scroll.js";

/** Privacy allow-list — snapshot-tested so categories never silently grow (PRD §5.1, §16). */
export const AUTOCAPTURE_COLLECTORS = [
  "clicks",
  "forms",
  "outboundLinks",
  "downloads",
  "scroll",
  "rageClicks",
  "pageViews",
] as const;

export type AutocaptureCollectorName = (typeof AUTOCAPTURE_COLLECTORS)[number];

/** Global on/off, or per-category map (omitted keys default to enabled). */
export type CollectAutocaptureConfig =
  | boolean
  | Partial<Record<AutocaptureCollectorName, boolean>>;

export interface AutocaptureOptions {
  captureElementText?: boolean;
  downloadExtensions?: string[];
  redactPath?: PathRedactor;
  debug?: boolean;
}

export interface AutocaptureHandle {
  stop: () => void;
  resetScroll: () => void;
}

export function isAutocaptureEnabled(
  config: CollectAutocaptureConfig | undefined,
  name: AutocaptureCollectorName,
): boolean {
  if (config === false) return false;
  if (config === true || config === undefined) return true;
  return config[name] !== false;
}

/**
 * Registers DOM listeners. `pageViews` is handled by `LandscapeClient`
 * (initial `$pageview` on start) — this module does not emit `$pageview`.
 */
export function startAutocapture(
  emit: (name: string, properties: EventProperties) => void,
  config: CollectAutocaptureConfig | undefined,
  options: AutocaptureOptions = {},
): AutocaptureHandle {
  if (typeof window === "undefined" || config === false) {
    return { stop() {}, resetScroll() {} };
  }

  const out = options.debug
    ? (name: string, properties: EventProperties): void => {
        console.debug("[landscape]", name, properties);
        emit(name, properties);
      }
    : emit;

  const stops: Array<() => void> = [];
  const clicks = isAutocaptureEnabled(config, "clicks");
  const outboundLinks = isAutocaptureEnabled(config, "outboundLinks");
  const downloads = isAutocaptureEnabled(config, "downloads");
  const rageClicks = isAutocaptureEnabled(config, "rageClicks");

  if (clicks || outboundLinks || downloads || rageClicks) {
    stops.push(
      startClicks({
        emit: out,
        clicks,
        outboundLinks,
        downloads,
        captureElementText: options.captureElementText === true,
        extensions: options.downloadExtensions,
        redactPath: options.redactPath,
        onRage: rageClicks ? createRageDetector(out) : undefined,
      }),
    );
  }

  if (isAutocaptureEnabled(config, "forms")) {
    stops.push(startForms(out));
  }

  let resetScroll = (): void => {};
  if (isAutocaptureEnabled(config, "scroll")) {
    const scroll = startScroll(out);
    stops.push(scroll.stop);
    resetScroll = scroll.reset;
  }

  return {
    stop: () => {
      for (const stop of stops) stop();
    },
    resetScroll,
  };
}
