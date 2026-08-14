import type { EventProperties, LandscapeEvent } from "@hyperreal/landscape-core";

/**
 * Narrows a `track` function to a schema registry's `trackArgs` tuple.
 * Pass a Landscape client or the deprecated manual-tracking shim, plus
 * the result of `defineEvents` / `defineEventsZod`.
 */
export function createTypedTrack<T extends { trackArgs: [string, EventProperties?] }>(
  source: {
    track: (name: string, properties?: EventProperties) => LandscapeEvent | undefined;
  },
  _events: T,
): (...args: T["trackArgs"]) => LandscapeEvent | undefined {
  return ((name: string, properties?: EventProperties) =>
    source.track(name, properties)) as (...args: T["trackArgs"]) => LandscapeEvent | undefined;
}
