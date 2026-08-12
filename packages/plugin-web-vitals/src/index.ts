import type { Plugin, PluginContext } from "@hyperreal/landscape-core";
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";

/** Options for {@link webVitalsPlugin}. */
export interface WebVitalsPluginOptions {
  /** Prefix for the tracked event name. Default: empty → `"web_vital"`. */
  eventPrefix?: string;
}

/**
 * Plugin that reports CLS/LCP/INP/FCP/TTFB via `web-vitals`.
 * @param options Optional event name prefix.
 */
export function webVitalsPlugin(options: WebVitalsPluginOptions = {}): Plugin {
  const eventName = `${options.eventPrefix ?? ""}web_vital`;

  return {
    name: "web-vitals",
    onInit(ctx: PluginContext) {
      if (typeof window === "undefined") return;

      const report = (metric: Metric) => {
        ctx.track(eventName, {
          name: metric.name,
          value: metric.value,
          rating: metric.rating,
          id: metric.id,
        });
      };

      onCLS(report);
      onLCP(report);
      onINP(report);
      onFCP(report);
      onTTFB(report);
    },
  };
}
