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

Creates (or replaces) the singleton client. Subsequent module-level `identify`, `page`, etc. call through this instance. Returns the active `LandscapeClient`. Autocapture starts on `init()` in the browser.

## Example

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
```

Custom events via the optional manual-tracking plugin:

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("signed_up", { plan: "pro" });
```

## Common options

| Option | Default | Notes |
|---|---|---|
| `endpoint` | — | Host ingestion URL for default `HttpTransport` |
| `transport` | from `endpoint` | Custom sender; overrides `endpoint` |
| `batchSize` | `10` | Flush when buffer reaches this size |
| `flushIntervalMs` | `5000` | Interval flush |
| `autoPageViews` | `true` | Emit `$pageview` on init when `window` exists. Also gated by `autocapture.pageViews`. |
| `defaultConsent` | `true` | Used when nothing is stored yet |
| `collectMetadata` | `true` | `boolean` or per-collector map (e.g. `{ browser: false }`) to narrow the default set |
| `autocapture` | `true` | `boolean` or per-category map (e.g. `{ forms: false }`) |
| `captureElementText` | `false` | Include element `innerText` on click events |
| `downloadExtensions` | pdf, zip, doc, … | Extensions treated as `$file_download` |
| `redactPath` | identity | Opt-in `$path` and click `href` pathname stripping |
| `debug` | `false` | Log autocapture events via `console.debug` |
| `validator` | — | Schema validator for non-`$` events |
| `plugins` | — | Registered at init |
| `onError` | — | Host error sink; public API never throws into the app |

## Related

- Instance API: construct `LandscapeClient` directly when you need multiple clients
- `getClient()` returns the singleton or `null` before `init`
- Autocapture categories: [Autocapture](/docs/autocapture)
