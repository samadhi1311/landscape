import type { EventProperties, LandscapeEvent } from "@hyperreal/landscape-core";
import type { ManualTracking } from "./index.js";

/**
 * Narrows {@link ManualTracking.track} to a schema registry's `trackArgs` tuple.
 * Pass the result of `defineEvents` / `defineEventsZod`.
 */
export function createTypedTrack<T extends { trackArgs: [string, EventProperties?] }>(
  manual: ManualTracking,
  _events: T,
): (...args: T["trackArgs"]) => LandscapeEvent | undefined {
  return ((name: string, properties?: EventProperties) =>
    manual.track(name, properties)) as (...args: T["trackArgs"]) => LandscapeEvent | undefined;
}
