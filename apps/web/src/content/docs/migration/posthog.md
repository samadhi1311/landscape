---
title: From PostHog
description: Map posthog.capture / identify to Landscape verbs.
section: migration
order: 32
---

PostHog is a product-analytics platform (ingestion, storage, UI — self-hostable or cloud). Landscape replaces the **SDK collection** layer only; you bring the backend and dashboards.

## Call mapping

| PostHog | Landscape |
|---|---|
| `posthog.init(apiKey, { api_host })` | `init({ endpoint })` |
| `posthog.capture(event, properties)` | `manual.track(event, properties)` |
| `posthog.identify(distinctId, properties)` | `identify(distinctId, properties)` |
| `posthog.people.set(properties)` | `setUserProperties(properties)` |
| Autocapture / pageview config | default-on autocapture in core; `page()` or a router tracker |
| `posthog.reset()` | `reset()` |
| Feature flags / session replay | not in Landscape — keep a separate tool if needed |

## Example

```ts
// Before (PostHog)
posthog.capture("button_clicked", { id: "cta" });
posthog.identify("user_123", { plan: "pro" });

// After (Landscape)
import { init, identify } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("button_clicked", { id: "cta" });
identify("user_123", { plan: "pro" });
```

## Gotchas

- Session recording is not provided. Behavioral autocapture (clicks, forms, outbound links, downloads, scroll, rage clicks) is on by default in core.
- `$pageview` / `$pageleave` PostHog conventions become Landscape `page()` / `$pageview`; leave/unload flushes use `sendBeacon` under the hood via `flush` on hide.
- Distinct IDs map cleanly to `identify` + anonymous `visitorId` managed by Landscape until identify.
