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
 * Returns a `plugin` for `init({ plugins })` and a `track` bound after `onInit`.
 * Before `onInit`, `track` uses the singleton client when one exists.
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
