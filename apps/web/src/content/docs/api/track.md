---
title: track
description: Record a named analytics event with optional properties.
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

Records an event through the active client. No-ops if `init()` has not been called.

Returns the recorded event, or `undefined` if consent is denied, validation failed, or no client is initialized. Names prefixed with `$` are reserved for built-ins (`$pageview`, `$identify`, …).

## Example

```ts
import { track } from "@hyperreal/landscape-core";

track("button_clicked", { id: "cta", source: "hero" });
```

## Notes

- Properties are JSON-serializable key/value pairs (`EventProperties`).
- Automatic metadata (browser, path, country, …) is merged into `properties` before batching.
- With a `validator` from `@hyperreal/landscape-schema`, invalid custom events are dropped and reported via `onError`.
