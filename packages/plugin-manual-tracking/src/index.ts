import {
  getClient,
  type EventProperties,
  type LandscapeEvent,
  type Plugin,
  type PluginContext,
} from "@hyperreal/landscape-core";

/** Plugin plus a `track()` bound after `onInit`. */
export interface ManualTracking {
  plugin: Plugin;
  track: (name: string, properties?: EventProperties) => LandscapeEvent | undefined;
}

/**
 * @deprecated Use `track` from `@hyperreal/landscape-core`.
 *
 * Compatibility shim. Register `plugin` in `init({ plugins })`, or skip it —
 * `manual.track` falls back to the singleton client after `init()`.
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
      if (ctxTrack) return ctxTrack(name, properties);
      const client = getClient();
      if (!client) {
        console.warn(
          "[landscape] manualTrackingPlugin: track() called before init — use track() from @hyperreal/landscape-core",
        );
        return undefined;
      }
      return client.track(name, properties);
    },
  };
}
