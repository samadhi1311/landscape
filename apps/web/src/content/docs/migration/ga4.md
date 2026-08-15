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
| `gtag('event', name, params)` | `track(name, params)` |
| `gtag('set', 'user_id', id)` | `identify(id)` |
| `gtag('event', 'page_view', …)` | `page(properties)` or a router tracker |
| Consent Mode (`analytics_storage`) | `setConsent({ analytics })` |
| User properties | `setUserProperties(traits)` |

## Replace an event

```ts
import { init, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("sign_up", { method: "google" });
```

## Constraints

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<ul>
<li>There is no Measurement ID. Set <code>endpoint</code> to your ingest route. See <a href="/docs/ingest">Ingesting Events</a>.</li>
<li>Enhanced Measurement pageviews do not transfer. Call <code>page()</code> or mount a <a href="/docs/framework/react">router tracker</a>. With React, <code>LandscapeProvider</code> already disables the initial <code>$pageview</code>. Do not set <code>autocapture: { pageViews: true }</code> unless you intend two <code>$pageview</code> events.</li>
<li>GA4 reserved names and parameter limits do not apply. Use <a href="/docs/typed-events">Typed events</a> if you want a contract.</li>
<li>Cross-domain and advertising identity are out of scope. Landscape does not fingerprint or stitch ads identity.</li>
</ul>
</aside>
