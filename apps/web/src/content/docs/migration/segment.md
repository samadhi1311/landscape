---
title: From Segment
description: Replace analytics.js track, identify, and page with Landscape verbs.
section: migration
order: 31
---

## Map calls

| Segment | Landscape |
|---|---|
| `analytics.load(writeKey)` | `init({ endpoint })` |
| `analytics.track(event, properties)` | `manual.track(event, properties)` |
| `analytics.identify(userId, traits)` | `identify(userId, traits)` |
| `analytics.page(name, properties)` | `page(properties)` |
| `analytics.group(…)` | not built in; emit a custom event or fold account fields into traits |
| `analytics.reset()` | `reset()` |
| `analytics.user().traits()` updates | `setUserProperties(traits)` |

## Replace an event

```ts
import { init, identify } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("Order Completed", { revenue: 49.0 });
identify("user_123", { email: "a@b.co" });
```

## Constraints

- There is no write key and no Segment destinations. Your server must accept `{ events, context? }`, or you supply a custom `transport`. See [Ingesting Events](/docs/ingest).
- `group` is not a core verb.
- Landscape does not load third-party tags. If you still need client-side destination fan-out, you own that code.
