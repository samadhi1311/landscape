---
title: From GA4
description: Map gtag / Google Analytics 4 calls to Landscape verbs.
section: migration
order: 30
---

GA4 is a hosted measurement platform with Google’s dashboard and data plane. Landscape is an embedded library: you keep the same product instrumentation habits, but events go to **your** endpoint and **your** warehouse.

## Call mapping

| GA4 | Landscape |
|---|---|
| `gtag('config', MEASUREMENT_ID)` | `init({ endpoint })` |
| `gtag('event', name, params)` | `manual.track(name, params)` |
| `gtag('set', 'user_id', id)` / `user_id` config | `identify(id)` |
| `gtag('event', 'page_view', …)` / enhanced measurement pageviews | `page(properties)` or a router tracker |
| Consent Mode (`analytics_storage`) | `setConsent({ analytics })` |
| User properties | `setUserProperties(traits)` |

## Example

```ts
// Before (GA4)
gtag("event", "sign_up", { method: "google" });

// After (Landscape)
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("sign_up", { method: "google" });
```

## Gotchas

- There is no Measurement ID and no Google tag. Point `endpoint` at your own ingestion API.
- Automatic pageviews in GA4 Enhanced Measurement do not transfer. Call `page()` yourself or mount a framework router tracker; with React, keep `autoPageViews: false` on the provider to avoid double counts.
- GA4’s reserved event names and parameter limits do not apply. Prefer your own schema via `@hyperreal/landscape-schema`.
- Cross-domain / advertising features are out of scope — Landscape does not fingerprint or stitch ads identity.
