---
title: React
description: Wrap the tree with LandscapeProvider and emit page views from the router.
section: framework
order: 6
---

## Install

```bash
pnpm add @hyperreal/landscape-core @hyperreal/landscape-react
```

## Wrap the tree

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

`LandscapeProvider` (`packages/react/src/index.ts`) calls `init()` when you omit `client`. It defaults `autocapture.pageViews` to `false` so a router tracker owns `$pageview`. Pass `autocapture: { pageViews: true }` in `config` to override.

Pass `client` to share one instance across roots. The provider does not destroy an external client on unmount. A provider-created client is destroyed on unmount.

## Record custom events

Register the plugin on the provider and wrap with `ManualTrackingProvider`.

```tsx
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";
import { ManualTrackingProvider, useManualTrack } from "@hyperreal/landscape-plugins-manual-tracking/react";
import { useIdentify, usePageView } from "@hyperreal/landscape-react";

const manual = manualTrackingPlugin();

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events", plugins: [manual.plugin] }}>
      <ManualTrackingProvider tracking={manual}>{children}</ManualTrackingProvider>
    </LandscapeProvider>
  );
}

function Checkout() {
  const track = useManualTrack();
  const identify = useIdentify();
  const page = usePageView();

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

| Hook | Package | Behavior |
|---|---|---|
| `useManualTrack()` | `@hyperreal/landscape-plugins-manual-tracking/react` | throws outside `ManualTrackingProvider` |
| `useIdentify()` | `@hyperreal/landscape-react` | bound `identify` |
| `usePageView()` | `@hyperreal/landscape-react` | bound `page`; pass `{ enabled: false }` to no-op |
| `useLandscape()` | `@hyperreal/landscape-react` | raw `LandscapeClient`; throws outside `LandscapeProvider` |

Use `useLandscape()` for `flush`, `setConsent`, and `registerPlugin`.

## Track route changes

Render one tracker inside `LandscapeProvider`. Each emits `$pageview` and dedupes identical pathname + search keys.

### React Router

Render inside both `LandscapeProvider` and the router tree (`packages/react/src/react-router.ts`).

```tsx
import { BrowserRouter } from "react-router";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { ReactRouterTracker } from "@hyperreal/landscape-react/react-router";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      <BrowserRouter>
        <ReactRouterTracker />
        {children}
      </BrowserRouter>
    </LandscapeProvider>
  );
}
```

### Next.js App Router

Client component. Typical location: a root layout wrapper (`packages/react/src/next-app.ts`).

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
import type { AppProps } from "next/app";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextPagesRouterTracker } from "@hyperreal/landscape-react/next-pages";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      <NextPagesRouterTracker />
      <Component {...pageProps} />
    </LandscapeProvider>
  );
}
```

`NextPagesRouterTracker` (`packages/react/src/next-pages.ts`) listens to `routeChangeComplete` only. It does not emit the first page. Call `page()` once, or set `autocapture: { pageViews: true }` in `config`.

## Constraints

- `init` and `page` no-op without `window`. Autocapture listeners are browser-only.
- Do not mount two trackers on the same tree.
- Do not also call `page()` on every mount during hydration if a tracker is already emitting.
