---
title: track
description: Record a named custom event via the optional manual-tracking plugin.
section: api
order: 11
verb: track
---

## Signature

```ts
function track(
  name: string,
  properties?: EventProperties,
): LandscapeEvent | undefined
```

`track` is **not** exported from `@hyperreal/landscape-core`. Install `@hyperreal/landscape-plugins-manual-tracking`, register the plugin at `init`, then call `manual.track`.

Returns the recorded event, or `undefined` if consent is denied, validation failed, or the plugin has not been initialized. Names prefixed with `$` are reserved for built-ins (`$pageview`, `$identify`, `$click`, …).

## Example

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("button_clicked", { id: "cta", source: "hero" });
```

## Notes

- Properties are JSON-serializable key/value pairs (`EventProperties`).
- Automatic metadata (browser, path, country, …) is merged into `properties` before batching.
- With a `validator` from `@hyperreal/landscape-schema`, invalid custom events are dropped and reported via `onError`.
- For typed `track` args, use `createTypedTrack` from `@hyperreal/landscape-plugins-manual-tracking/typed`.
