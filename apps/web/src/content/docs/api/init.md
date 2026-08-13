---
title: init
description: Create and configure the Landscape client.
section: api
order: 10
verb: init
---

## Signature

```ts
function init(config?: LandscapeConfig): LandscapeClient
```

Creates (or replaces) the singleton client. Subsequent module-level `track`, `identify`, etc. call through this instance. Returns the active `LandscapeClient`.

## Example

```ts
import { init, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("signed_up", { plan: "pro" });
```

## Common options

| Option | Default | Notes |
|---|---|---|
| `endpoint` | — | Host ingestion URL for default `HttpTransport` |
| `transport` | from `endpoint` | Custom sender; overrides `endpoint` |
| `batchSize` | `10` | Flush when buffer reaches this size |
| `flushIntervalMs` | `5000` | Interval flush |
| `autoPageViews` | `true` | Emit `$pageview` on init when `window` exists |
| `defaultConsent` | `true` | Used when nothing is stored yet |
| `collectMetadata` | `true` | `boolean` or per-collector map (e.g. `{ browser: false }`) to narrow the default set |
| `redactPath` | identity | Opt-in `$path` PII stripping |
| `validator` | — | Schema validator for non-`$` events |
| `plugins` | — | Registered at init |
| `onError` | — | Host error sink; public API never throws into the app |

## Related

- Instance API: construct `LandscapeClient` directly when you need multiple clients
- `getClient()` returns the singleton or `null` before `init`
