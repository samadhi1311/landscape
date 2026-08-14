---
"@hyperreal/landscape-core": major
"@hyperreal/landscape-react": minor
"@hyperreal/landscape-plugins-manual-tracking": minor
---

Autocapture (clicks, forms, outbound links, downloads, scroll, rage clicks, page views) is on by default. Toggle with `autocapture`. Skip the initial `$pageview` with `autocapture: { pageViews: false }`. Custom events use core `track()`. Path redaction helpers are `@hyperreal/landscape-core/redact`. React: `useTrack()`.
