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
| `analytics.track(event, properties)` | `track(event, properties)` |
| `analytics.identify(userId, traits)` | `identify(userId, traits)` |
| `analytics.page(name, properties)` | `page(properties)` |
| `analytics.group(…)` | not built in; emit a custom event or fold account fields into traits |
| `analytics.reset()` | `reset()` |
| `analytics.user().traits()` updates | `setUserProperties(traits)` |

## Replace an event

```ts
import { init, identify, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("Order Completed", { revenue: 49.0 });
identify("user_123", { email: "a@b.co" });
```

## Constraints

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<ul>
<li>There is no write key and no Segment destinations. Your server must accept <code>{ events, context? }</code>, or you supply a custom <code>transport</code>. See <a href="/docs/ingest">Ingesting Events</a>.</li>
<li><code>group</code> is not a core verb.</li>
<li>Landscape does not load third-party tags. If you still need client-side destination fan-out, you own that code.</li>
</ul>
</aside>
