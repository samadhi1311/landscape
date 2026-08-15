---
title: From Mixpanel
description: Replace mixpanel.track, identify, and people.set with Landscape verbs.
section: migration
order: 33
---

## Map calls

| Mixpanel | Landscape |
|---|---|
| `mixpanel.init(token)` | `init({ endpoint })` |
| `mixpanel.track(event, properties)` | `track(event, properties)` |
| `mixpanel.identify(userId)` | `identify(userId)` |
| `mixpanel.people.set(traits)` | `setUserProperties(traits)` |
| `mixpanel.track_pageview` | `page(properties)` |
| `mixpanel.reset()` | `reset()` |
| `mixpanel.register` super-properties | pass fields on each `track`, use an enricher, or set `defaultProperties` on the [server client](/docs/framework/server) |

## Replace an event

```ts
import { init, identify, setUserProperties, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
identify("user_123");
track("Purchase", { amount: 49 });
setUserProperties({ plan: "pro" });
```

## Constraints

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<ul>
<li>There is no project token. Auth and rate limits belong on your ingest route. See <a href="/docs/ingest">Ingesting Events</a>.</li>
<li>Super properties are not a global register. Attach shared fields per event, via <code>enrichers</code> on <a href="/docs/api/init">init</a>, or server <code>defaultProperties</code>.</li>
<li>People and cohort queries run against your store, not a Mixpanel UI.</li>
</ul>
</aside>
