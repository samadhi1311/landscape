import type {
  EventProperties,
  LandscapeEvent,
  Plugin,
  PluginContext,
} from "@hyperreal/landscape-core";

/** Plugin plus a `track()` bound after `onInit`. */
export interface ManualTracking {
  plugin: Plugin;
  track: (name: string, properties?: EventProperties) => LandscapeEvent | undefined;
}

/**
 * Optional custom-event surface. Register `plugin` in `init({ plugins })`, then call `track`.
 *
 * @example
 * ```ts
 * const manual = manualTrackingPlugin();
 * init({ endpoint: "/api/events", plugins: [manual.plugin] });
 * manual.track("checkout_completed", { plan: "pro" });
 * ```
 */
export function manualTrackingPlugin(): ManualTracking {
  let ctxTrack: PluginContext["track"] | undefined;

  return {
    plugin: {
      name: "manual-tracking",
      onInit(ctx) {
        ctxTrack = ctx.track;
      },
    },
    track: (name, properties) => {
      if (!ctxTrack) {
        console.warn(
          "[landscape] manualTrackingPlugin: track() called before init — register plugin in init({ plugins })",
        );
        return undefined;
      }
      return ctxTrack(name, properties);
    },
  };
}
