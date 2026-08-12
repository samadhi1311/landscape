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
| `posthog.capture(event, properties)` | `track(event, properties)` |
| `posthog.identify(distinctId, properties)` | `identify(distinctId, properties)` |
| `posthog.people.set(properties)` | `setUserProperties(properties)` |
| Autocapture / pageview config | explicit `page()` or a router tracker |
| `posthog.reset()` | `reset()` |
| Feature flags / session replay | not in Landscape — keep a separate tool if needed |

## Example

```ts
// Before (PostHog)
posthog.capture("button_clicked", { id: "cta" });
posthog.identify("user_123", { plan: "pro" });

// After (Landscape)
import { init, track, identify } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("button_clicked", { id: "cta" });
identify("user_123", { plan: "pro" });
```

## Gotchas

- Autocapture and session recording are not provided. Instrument the events you care about (or use the error-tracking / web-vitals plugins for those signals).
- `$pageview` / `$pageleave` PostHog conventions become Landscape `page()` / `$pageview`; leave/unload flushes use `sendBeacon` under the hood via `flush` on hide.
- Distinct IDs map cleanly to `identify` + anonymous `visitorId` managed by Landscape until identify.
