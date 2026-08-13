---
title: track
description: Record a named custom event with the manual-tracking plugin.
section: api
order: 11
verb: track
---

## Record a custom event

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("button_clicked", { id: "cta", source: "hero" });
```

`track` is not exported from `@hyperreal/landscape-core`. Install `@hyperreal/landscape-plugins-manual-tracking`, register `manual.plugin` in `init({ plugins })`, then call `manual.track`.

## Signature

```ts
function track(
  name: string,
  properties?: EventProperties,
): LandscapeEvent | undefined
```

`EventProperties` is a JSON-serializable object (`packages/core/src/types.ts`).

## Returns

The recorded event, or `undefined` when:

- `track` runs before `init` (console warning)
- consent is denied
- a `validator` rejects the event

## Requirements

- Names prefixed with `$` are reserved (`$pageview`, `$identify`, `$click`, and other built-ins).
- Automatic metadata is merged into `properties` before batching. Your keys override metadata on conflict.
- With a `validator` from `@hyperreal/landscape-schema`, invalid custom events are dropped and reported via `onError`.

## Typed arguments

```ts
import { createTypedTrack } from "@hyperreal/landscape-plugins-manual-tracking/typed";

const track = createTypedTrack(manual, events);
track("signed_up", { plan: "pro" });
```

See [Typed events](/docs/typed-events). React: `useManualTrack` on [React](/docs/framework/react).
