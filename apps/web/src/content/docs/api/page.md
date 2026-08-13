---
title: page
description: Emit a $pageview with the current URL, path, and title.
section: api
order: 13
verb: page
---

## Record a page view

```ts
import { page } from "@hyperreal/landscape-core";

page({ path: "/pricing", title: "Pricing" });
```

Call `init` first. Module-level `page` no-ops when no client exists.

## Signature

```ts
function page(properties?: EventProperties): void
```

## Behavior

Emits `$pageview` with `url`, `path`, and `title` from the DOM when available, then your `properties`. Extra keys override `url`, `path`, or `title`.

Resets scroll-depth thresholds for the new page.

No-ops when consent is denied.

## Defaults

`init` already emits one `$pageview` in the browser. Set `autocapture: { pageViews: false }` to skip it.

`LandscapeProvider` defaults `autocapture.pageViews` to `false` so a router tracker owns page views. See [React](/docs/framework/react).

`$path`, `$referrer`, and UTM metadata are recomputed on each emit.
