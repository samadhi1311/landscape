---
title: From GA4
description: Replace gtag calls with Landscape init, track, identify, and page.
section: migration
order: 30
---

## Map calls

| GA4 | Landscape |
|---|---|
| `gtag('config', MEASUREMENT_ID)` | `init({ endpoint })` |
| `gtag('event', name, params)` | `manual.track(name, params)` |
| `gtag('set', 'user_id', id)` | `identify(id)` |
| `gtag('event', 'page_view', …)` | `page(properties)` or a router tracker |
| Consent Mode (`analytics_storage`) | `setConsent({ analytics })` |
| User properties | `setUserProperties(traits)` |

## Replace an event

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("sign_up", { method: "google" });
```

## Constraints

- There is no Measurement ID. Set `endpoint` to your ingest route. See [Ingesting Events](/docs/ingest).
- Enhanced Measurement pageviews do not transfer. Call `page()` or mount a [router tracker](/docs/framework/react). With React, `LandscapeProvider` already disables the initial `$pageview`. Do not set `autocapture: { pageViews: true }` unless you intend two `$pageview` events.
- GA4 reserved names and parameter limits do not apply. Use [Typed events](/docs/typed-events) if you want a contract.
- Cross-domain and advertising identity are out of scope. Landscape does not fingerprint or stitch ads identity.
