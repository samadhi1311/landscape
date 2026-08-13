---
title: From Segment
description: Map analytics.js track / identify / page to Landscape.
section: migration
order: 31
---

Segment is a hosted CDP that routes events to destinations. Landscape covers the **collection** side only: same verb vocabulary, your transport and storage.

## Call mapping

| Segment | Landscape |
|---|---|
| `analytics.load(writeKey)` | `init({ endpoint })` |
| `analytics.track(event, properties)` | `manual.track(event, properties)` |
| `analytics.identify(userId, traits)` | `identify(userId, traits)` |
| `analytics.page(name, properties)` | `page(properties)` |
| `analytics.group(…)` | not built-in — model as `track` / traits if needed |
| `analytics.reset()` | `reset()` |
| `analytics.user().traits()` updates | `setUserProperties(traits)` |

## Example

```ts
// Before (Segment)
analytics.track("Order Completed", { revenue: 49.0 });
analytics.identify("user_123", { email: "a@b.co" });

// After (Landscape)
import { init, identify } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("Order Completed", { revenue: 49.0 });
identify("user_123", { email: "a@b.co" });
```

## Gotchas

- No write key, no Segment cloud destinations. Your server must accept Landscape’s `{ events, context? }` wire format (or you supply a custom `transport`).
- `group` / account-level APIs are not part of the fixed verb set — emit a custom event or fold account fields into traits.
- Client-side destination fan-out (Pixel, etc.) is your responsibility if you still need it; Landscape will not load third-party tags.
