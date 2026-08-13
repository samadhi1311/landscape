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
| `posthog.capture(event, properties)` | `manual.track(event, properties)` |
| `posthog.identify(distinctId, properties)` | `identify(distinctId, properties)` |
| `posthog.people.set(properties)` | `setUserProperties(properties)` |
| Autocapture / pageview config | default-on autocapture; `page()` or a router tracker |
| `posthog.reset()` | `reset()` |
| Feature flags / session replay | not in Landscape |

## Replace an event

```ts
import { init, identify } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("button_clicked", { id: "cta" });
identify("user_123", { plan: "pro" });
```

## Constraints

- Session recording is not provided. Clicks, forms, outbound links, downloads, scroll, and rage clicks are on by default. See [Autocapture](/docs/autocapture).
- PostHog `$pageview` maps to Landscape `page()` / `$pageview`. Unload flush uses `sendBeacon` via `flush` on hide.
- Anonymous `visitorId` is managed until `identify`. Pass that id as `distinctId` equivalent.
