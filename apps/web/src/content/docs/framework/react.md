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

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p><code>LandscapeProvider</code> (<code>packages/react/src/index.ts</code>) calls <code>init()</code> when you omit <code>client</code>. It defaults <code>autocapture.pageViews</code> to <code>false</code> so a router tracker owns <code>$pageview</code>. Pass <code>autocapture: { pageViews: true }</code> in <code>config</code> to override.</p>
</aside>

Pass `client` to share one instance across roots. The provider does not destroy an external client on unmount. A provider-created client is destroyed on unmount.

## Record custom events

```tsx
import { LandscapeProvider, useIdentify, usePageView, useTrack } from "@hyperreal/landscape-react";

export function Root({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={{ endpoint: "/api/events" }}>
      {children}
    </LandscapeProvider>
  );
}

function Checkout() {
  const track = useTrack();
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
| `useTrack()` | `@hyperreal/landscape-react` | bound `track`; throws outside `LandscapeProvider` |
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

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p><code>NextPagesRouterTracker</code> (<code>packages/react/src/next-pages.ts</code>) listens to <code>routeChangeComplete</code> only. It does not emit the first page. Call <code>page()</code> once, or set <code>autocapture: { pageViews: true }</code> in <code>config</code>.</p>
</aside>

## Constraints

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<ul>
<li><code>init</code> and <code>page</code> no-op without <code>window</code>. Autocapture listeners are browser-only.</li>
<li>Do not mount two trackers on the same tree.</li>
<li>Do not also call <code>page()</code> on every mount during hydration if a tracker is already emitting.</li>
</ul>
</aside>
