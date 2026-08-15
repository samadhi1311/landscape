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

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>Call <code>init</code> first. Module-level <code>page</code> no-ops when no client exists.</p>
</aside>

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

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p><code>LandscapeProvider</code> defaults <code>autocapture.pageViews</code> to <code>false</code> so a router tracker owns page views. See <a href="/docs/framework/react">React</a>.</p>
</aside>

`$path`, `$referrer`, and UTM metadata are recomputed on each emit.
