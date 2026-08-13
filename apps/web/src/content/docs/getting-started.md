---
title: Getting Started
description: Install Landscape, call init, and start capturing events.
section: getting-started
order: 1
---

## Install

```bash
pnpm add @hyperreal/landscape-core
```

## Capture events

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
```

`endpoint` is your ingest route. Landscape POSTs JSON `{ events, context? }` to it.

Without `endpoint` or a custom `transport`, sends are no-ops. Events are not delivered.

## What starts by default

In the browser, `init()`:

- starts autocapture (clicks, forms, outbound links, downloads, scroll, rage clicks)
- emits one `$pageview`
- attaches metadata such as `$path`, `$browser`, and `$country`
- flushes every 10 events or 5000 ms, and on `pagehide` / `visibilitychange` to hidden

Consent defaults to `{ analytics: true }` until something is stored. See [setConsent](/docs/api/set-consent).

## Record a custom event

`track` is not exported from `@hyperreal/landscape-core`.

```bash
pnpm add @hyperreal/landscape-plugins-manual-tracking
```

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("signed_up", { plan: "pro" });
```

Register `manual.plugin` in `init({ plugins })` before calling `manual.track`. Calling `track` earlier logs a warning and returns `undefined`.

## Receive batches

Handle POST `/api/events` (or your `endpoint`) and return 2xx. Merge `context` into each event's `properties`. See [Ingesting Events](/docs/ingest). Runnable reference: `examples/server/src/index.ts`.

## Next

| Task | Page |
|---|---|
| Toggle autocapture categories | [Autocapture](/docs/autocapture) |
| React / Next.js | [React](/docs/framework/react) |
| Validate custom events | [Typed events](/docs/typed-events) |
| Web Vitals and errors | [Plugins](/docs/plugins) |
| `init` options | [init](/docs/api/init) |
