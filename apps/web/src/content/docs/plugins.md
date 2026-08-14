---
title: Plugins
description: Register Web Vitals, unhandled errors, or a custom plugin at init.
section: getting-started
order: 5
---

## Add Web Vitals

```bash
pnpm add @hyperreal/landscape-plugins-web-vitals
```

```ts
import { init } from "@hyperreal/landscape-core";
import { webVitalsPlugin } from "@hyperreal/landscape-plugins-web-vitals";

init({
  endpoint: "/api/events",
  plugins: [webVitalsPlugin()],
});
```

`webVitalsPlugin` (`packages/plugin-web-vitals/src/index.ts`) records CLS, LCP, INP, FCP, and TTFB. Default event name: `web_vital`. Properties: `name`, `value`, `rating`, `id`.

```ts
webVitalsPlugin({ eventPrefix: "app_" }); // event name: app_web_vital
```

No-op without `window`.

## Capture unhandled errors

```bash
pnpm add @hyperreal/landscape-plugins-error-tracking
```

```ts
import { init } from "@hyperreal/landscape-core";
import { errorTrackingPlugin } from "@hyperreal/landscape-plugins-error-tracking";

init({
  endpoint: "/api/events",
  plugins: [errorTrackingPlugin()],
});
```

`errorTrackingPlugin` (`packages/plugin-error-tracking/src/index.ts`) listens to `window` `error` and `unhandledrejection`.

| Option | Default |
|---|---|
| `errorEventName` | `"$error"` |
| `rejectionEventName` | `"$unhandled_rejection"` |

`$error` properties: `message`, `filename`, `lineno`, `colno`, and `stack` when present. `$unhandled_rejection` properties: `reason`, and `stack` when the rejection is an `Error`.

No-op without `window`. Off unless you register the plugin.

## Register after init

```ts
import { getClient } from "@hyperreal/landscape-core";

getClient()?.registerPlugin(webVitalsPlugin());
```

`getClient()` returns `null` before `init`.

## Custom `track()`

`track()` is a core verb. See [track](/docs/api/track). `@hyperreal/landscape-plugins-manual-tracking` is a deprecated compatibility shim.

## Plugin contract

A plugin (`packages/core/src/types.ts`) may implement `onInit`, `onBeforeTrack`, `onAfterTrack`, `onFlush`, and `onError`. Returning `null` from `onBeforeTrack` drops the event.

Default circuit breaker: 3 consecutive plugin errors (`pluginCircuitBreakerThreshold`).
