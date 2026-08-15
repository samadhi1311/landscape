---
title: Introduction
description: Capture analytics in your app and POST batches to your own endpoint.
section: introduction
order: 0
---

Call `init()` to start autocapture. Landscape sends event batches to the URL you set as `endpoint`. You store and query the data yourself.

<aside class="docs-note">
<i class="ph ph-package" aria-hidden="true"></i>
<p>Landscape does not host a dashboard, ingestion service, or warehouse.</p>
</aside>

## Install and capture

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
```

`init()` starts clicks, forms, page views, outbound links, downloads, scroll, and rage-click capture in the browser. Call `track()` for custom events. See [Getting Started](/docs/getting-started).

## Packages

| Task | Package |
|---|---|
| Browser capture | `@hyperreal/landscape-core` |
| React, React Router, Next.js | `@hyperreal/landscape-react` |
| Custom `track()` | `@hyperreal/landscape-core` (`track`) |
| Typed `track()` | `@hyperreal/landscape-plugins-manual-tracking/typed` (`createTypedTrack`) |
| Typed event contracts | `@hyperreal/landscape-schema` or `@hyperreal/landscape-schema/zod` |
| Node / edge emit | `@hyperreal/landscape-server` |
| Web Vitals / unhandled errors | `@hyperreal/landscape-plugins-web-vitals`, `@hyperreal/landscape-plugins-error-tracking` |

## Defaults

| Setting | Default |
|---|---|
| Autocapture | all categories on |
| `autocapture.pageViews` | `true` in core `init()`; `false` under `LandscapeProvider` |
| `defaultConsent` | `true` |
| `collectMetadata` | all collectors on |
| `batchSize` | `10` |
| `flushIntervalMs` | `5000` |
| `track()` | core verb; not required for autocapture |

## Constraints

- No PII collection, fingerprinting, or cross-site tracking.
- `$`-prefixed names are reserved for built-in events.
- Public verbs never throw into the host app. Pass `onError` to observe failures.
- `@hyperreal/landscape-server` emits events. It does not receive browser batches.

Receive batches on [Ingesting Events](/docs/ingest). Configure capture on [Autocapture](/docs/autocapture).
