---
"@hyperreal/landscape-core": major
"@hyperreal/landscape-react": minor
"@hyperreal/landscape-plugins-manual-tracking": minor
---

Autocapture-first: default-on behavioral capture (clicks, forms, outbound links, downloads, scroll, rage clicks) in core. Config key is `autocapture` (not `collectAutocapture`). Remove `autoPageViews`; use `autocapture: { pageViews: false }` to skip the initial `$pageview`. Remove public `track()` from `@hyperreal/landscape-core`; custom events now live in `@hyperreal/landscape-plugins-manual-tracking`.
