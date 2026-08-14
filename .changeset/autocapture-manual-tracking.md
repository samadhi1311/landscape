---
"@hyperreal/landscape-core": major
"@hyperreal/landscape-react": minor
"@hyperreal/landscape-plugins-manual-tracking": minor
---

Autocapture-first: default-on behavioral capture (clicks, forms, outbound links, downloads, scroll, rage clicks) in core. Config key is `autocapture` (not `collectAutocapture`). Remove `autoPageViews`; use `autocapture: { pageViews: false }` to skip the initial `$pageview`. Public `track()` is a core verb. `@hyperreal/landscape-plugins-manual-tracking` is a deprecated compatibility shim. `@hyperreal/landscape-react` adds `useTrack()`.
