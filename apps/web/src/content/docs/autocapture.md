---
title: Autocapture
description: Default-on behavioral capture — categories, payloads, and toggles.
section: getting-started
order: 2
---

Autocapture starts in the browser the moment `init()` runs. Categories are enumerated in `AUTOCAPTURE_COLLECTORS` and each is independently toggleable.

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
```

## Categories

| Category | Event | Trigger | Payload | Notes |
|---|---|---|---|---|
| `clicks` | `$click` | capture-phase `click` | `tag`, `id`, `classList`, `data-*`, `href`, `x`, `y` | No `innerText` unless `captureElementText: true` |
| `forms` | `$form_submit` | `submit` | `formId`, `formName`, `action`, `fieldNames` | Field **values** are never captured |
| `outboundLinks` | `$outbound_link` | click on cross-origin `<a>` | click payload plus `host` | Subset of clicks |
| `downloads` | `$file_download` | click on a download link | click payload plus `filename`, `extension` | Known extensions, or `download` attribute |
| `scroll` | `$scroll_depth` | throttled `scroll` | `percent` (`25` / `50` / `75` / `100`) | Once per threshold per page; resets on `page()` |
| `rageClicks` | `$rage_click` | ≥3 clicks in ~1s within 32px | same as `$click` plus `count` | Global spatial window |
| `pageViews` | `$pageview` | `init` (browser) and `page()` / router trackers | `url`, `path`, `title` | Also gated by `autoPageViews` |

## Config

```ts
init({
  endpoint: "/api/events",
  autocapture: true, // default — all categories on
  // autocapture: false, // disable all
  // autocapture: { forms: false, rageClicks: false },
  captureElementText: false,
  downloadExtensions: ["pdf", "zip", "doc", "docx", "xls", "xlsx", "csv", "dmg", "exe", "pkg"],
  autoPageViews: true,
  debug: false, // `true` logs autocapture events via console.debug
});
```

`pageViews: false` on the `autocapture` map suppresses the initial `$pageview` the same way `autoPageViews: false` does. Explicit `page()` calls still emit.

`redactPath` also applies to click `href` pathnames, not only `$path` metadata.

## Related

- [init](/docs/api/init) — full option list
- [page](/docs/api/page) — SPA / router page views
- [track](/docs/api/track) — optional custom events
