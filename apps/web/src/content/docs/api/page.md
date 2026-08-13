---
title: page
description: Record a page or screen view.
section: api
order: 13
verb: page
---

## Signature

```ts
function page(properties?: EventProperties): void
```

Emits a `$pageview` with `url`, `path`, and `title` when the DOM is available, plus any extra properties you pass.

## Example

```ts
import { page } from "@hyperreal/landscape-core";

page({ path: "/pricing", title: "Pricing" });
```

## Notes

- With `autoPageViews: true` (default), `init` already fires one page view in the browser. Set `autoPageViews: false` **or** `autocapture: { pageViews: false }` to skip it.
- In SPAs, prefer a router tracker (React Router / Next.js) or call `page()` on each navigation — dynamic `$path` / `$referrer` / UTM are recomputed per emit.
- Framework adapters set `autoPageViews: false` on the provider so trackers own page views and avoid double counting.
