---
title: React
description: Provider, hooks, and router trackers for React, React Router, and Next.js.
section: framework
order: 2
---

Install the adapter next to core:

```bash
pnpm add @hyperreal/landscape-core @hyperreal/landscape-react
```

## Provider

Wrap your tree with `LandscapeProvider`. It creates a client via `init` when you do not pass one; `autoPageViews` defaults to `false` so route trackers own page views.

```tsx
import { LandscapeProvider } from "@hyperreal/landscape-react";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      {children}
    </LandscapeProvider>
  );
}
```

Pass an existing `client` if you need to share one instance across roots; the provider will not destroy an external client on unmount.

## Hooks

```tsx
import { useIdentify, usePageView } from "@hyperreal/landscape-react";
import { useManualTrack } from "@hyperreal/landscape-plugins-manual-tracking/react";

function Checkout() {
  const track = useManualTrack();
  const identify = useIdentify();
  const page = usePageView(); // pass { enabled: false } to no-op

  return (
    <button
      onClick={() => {
        identify("user_123", { plan: "pro" });
        track("checkout_started", { cart_total: 49 });
        page({ path: "/checkout" });
      }}
    >
      Continue
    </button>
  );
}
```

Wrap the tree with `ManualTrackingProvider` (and register `manual.plugin` in `init` / provider config). `useLandscape()` returns the raw `LandscapeClient` when you need `flush`, `setConsent`, or `registerPlugin`.

## Router trackers

Render the matching tracker **inside** `LandscapeProvider`. Each emits `$pageview` on navigation and dedupes identical pathname+search keys.

### React Router

```tsx
import { ReactRouterTracker } from "@hyperreal/landscape-react/react-router";

<LandscapeProvider config={{ endpoint: "/api/events" }}>
  <BrowserRouter>
    <ReactRouterTracker />
    <Routes>{/* … */}</Routes>
  </BrowserRouter>
</LandscapeProvider>
```

### Next.js App Router

Client component — typically in a root layout client wrapper:

```tsx
"use client";

import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextAppRouterTracker } from "@hyperreal/landscape-react/next-app";

export function Analytics({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      <NextAppRouterTracker />
      {children}
    </LandscapeProvider>
  );
}
```

### Next.js Pages Router

```tsx
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextPagesRouterTracker } from "@hyperreal/landscape-react/next-pages";

export default function App({ Component, pageProps }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      <NextPagesRouterTracker />
      <Component {...pageProps} />
    </LandscapeProvider>
  );
}
```

## SSR and double counting

- Core `init` / `page` no-op safely without `window`. Autocapture listeners are browser-only.
- Prefer `autoPageViews: false` under the provider and let a single router tracker emit page views — avoid also calling `page()` on every mount during hydration.
- Do not mount two trackers for the same router tree.
