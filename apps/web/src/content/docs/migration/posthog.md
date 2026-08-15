---
title: From PostHog
description: Replace posthog.capture and identify with Landscape verbs.
section: migration
order: 32
---

## Map calls

| PostHog | Landscape |
|---|---|
| `posthog.init(apiKey, { api_host })` | `init({ endpoint })` |
| `posthog.capture(event, properties)` | `track(event, properties)` |
| `posthog.identify(distinctId, properties)` | `identify(distinctId, properties)` |
| `posthog.people.set(properties)` | `setUserProperties(properties)` |
| Autocapture / pageview config | default-on autocapture; `page()` or a router tracker |
| `posthog.reset()` | `reset()` |
| Feature flags / session replay | not in Landscape |

## Replace an event

```ts
import { init, identify, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("button_clicked", { id: "cta" });
identify("user_123", { plan: "pro" });
```

## Constraints

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<ul>
<li>Session recording is not provided. Clicks, forms, outbound links, downloads, scroll, and rage clicks are on by default. See <a href="/docs/autocapture">Autocapture</a>.</li>
<li>PostHog <code>$pageview</code> maps to Landscape <code>page()</code> / <code>$pageview</code>. Unload flush uses <code>sendBeacon</code> via <code>flush</code> on hide.</li>
<li>Anonymous <code>visitorId</code> is managed until <code>identify</code>. Pass that id as <code>distinctId</code> equivalent.</li>
</ul>
</aside>
