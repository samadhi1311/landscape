---
title: From Mixpanel
description: Map mixpanel.track and people.set to Landscape.
section: migration
order: 33
---

Mixpanel is a hosted product-analytics SaaS with its own UI and ingestion. Landscape is the embeddable pipeline: same product events, your endpoint.

## Call mapping

| Mixpanel | Landscape |
|---|---|
| `mixpanel.init(token)` | `init({ endpoint })` |
| `mixpanel.track(event, properties)` | `manual.track(event, properties)` |
| `mixpanel.identify(userId)` | `identify(userId)` |
| `mixpanel.people.set(traits)` | `setUserProperties(traits)` |
| `mixpanel.track_pageview` / manual page | `page(properties)` |
| `mixpanel.reset()` | `reset()` |
| `mixpanel.register` super-properties | merge into each `track` call, or an enricher / `defaultProperties` on the server client |

## Example

```ts
// Before (Mixpanel)
mixpanel.track("Purchase", { amount: 49 });
mixpanel.people.set({ plan: "pro" });

// After (Landscape)
import { init, identify, setUserProperties } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
identify("user_123");
manual.track("Purchase", { amount: 49 });
setUserProperties({ plan: "pro" });
```

## Gotchas

- No project token. Authentication and rate limits belong on your ingestion API.
- Mixpanel “super properties” are not a first-class global register — attach shared fields per event, via enrichers, or server `defaultProperties`.
- People / cohort features live in Mixpanel’s product; with Landscape you query your own store.
