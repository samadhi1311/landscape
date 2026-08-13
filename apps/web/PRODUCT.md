# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: developers evaluating or adopting Landscape, reading docs during a proof-of-concept or integration. Per PRD personas:
- SaaS product engineer (Next.js/Remix monolith) — wants fast setup, in-app usage dashboards without buying a BI tool.
- Platform/infra engineer — wants strong typing, extensibility, org-wide schema enforcement.
- Open-source maintainer — wants lightweight, privacy-respecting usage analytics without a third-party trust dependency.
- Framework author — wants an easy adapter surface.
- Enterprise application team (regulated industry) — needs data residency, auditability.

## Product Purpose

This site is the documentation and marketing surface for **Landscape** (`@hyperreal/landscape-*`), an embedded, framework-agnostic analytics library that developers `npm install` directly into their own application. It is not the product itself — it explains, documents, and helps adopt a library. Success = a visitor reaches a working `init()` call fast (PRD target: <5 min time-to-first-event) and finds the API reference, framework guides, and migration guides they need.

## Positioning

Landscape is a dependency, not a destination — comparable to how an ORM relates to a database, not how a SaaS analytics tool relates to an app. Where GA/Segment/Mixpanel/PostHog/Plausible are hosted platforms with their own UI, Landscape has no hosted dashboard, no ingestion service, and no UI of its own: it's the collection/pipeline layer the host application owns and builds its own dashboards on top of. Landscape matches GA-style drop-in autocapture (clicks, forms, navigation, outbound links, downloads, scroll) out of the box — same zero-instrumentation UX, but data never leaves the host application.

## Operating Context

- Visitors arrive to evaluate (compare vs. GA4/Segment/PostHog/Mixpanel/Plausible), then to integrate (quick-start, API reference, framework guide) and later to reference (cookbook recipes, migration guides).
- Quick-start onboarding covers zero-config autocapture only (`init()` → events flow). Typed custom events (`track()`) are a distinct, later doc step via the manual-tracking plugin guide — do not conflate the two paths.
- Framework-specific docs: React (MVP), with Vue/Svelte/Astro/SolidJS/Next.js/Nuxt/SvelteKit/Remix planned for V1.
- Site sits in the same pnpm/turborepo monorepo as the library packages (`packages/core`, `packages/react`, `packages/schema`) and runnable examples (`examples/vanilla`, `examples/react`, `examples/server`), which double as living documentation.

## Capabilities and Constraints

- Must document core verbs (autocapture-first): `init`, `identify`, `page`, `setUserProperties`, `setConsent`, `flush`, `reset` — the fixed public verb vocabulary (never expand casually).
- Must document optional manual-tracking verb: `track` (via `@hyperreal/landscape-plugins-manual-tracking`) — separate from core, not required for autocapture.
- Quick-start must credibly demonstrate <5 minute time-to-first-event (autocapture-only; no `track()` calls required).
- API reference is generated from TSDoc in source, not hand-authored — docs content pipeline should assume this.
- Must carry migration guides from GA4, Segment, PostHog, Mixpanel.
- Must carry framework integration guides per adapter, including SSR-specific gotchas (e.g. avoiding double-counted page views on hydration).
- Must document the enumerated default-collected metadata list (PRD §5.4) accurately — this list is privacy-audited in the library itself, so docs must never imply more or less than what's actually collected.
- Must document the default autocapture category list (clicks, forms, outbound links, downloads, scroll, rage clicks, page views — PRD §5.1) as accurately and completely as the metadata list — same privacy-audit rigor applies.
- Constraint: this is a docs/marketing site only — it must not imply Landscape ships a hosted dashboard, ingestion endpoint, or storage layer (explicit non-goal of the product).
- Currently an unbuilt Astro starter scaffold (`apps/web`) — no content, pages, or visual system yet.

## Brand Commitments

- Provider: **hyperreal.** Product: **Landscape**.
- Package naming: `@hyperreal/landscape-core`, `-react`, `-schema`, `-server`, `-plugins-*` (incl. `-plugins-manual-tracking`, `-plugins-web-vitals`, `-plugins-error-tracking`).
- API naming convention: verb-first functions (`identify`, `page`; `track` via manual-tracking plugin), noun-first types (`LandscapeEvent`, `LandscapeSession`).

## Evidence on Hand

- Full PRD at `.docs/product-requirements.md` and engineering build plan at `.docs/implementation-plan.md` — primary source for all claims above.
- Working reference implementations exist in-repo: `examples/vanilla` and `examples/react` playgrounds, each demonstrating tracking calls and a dashboard view fed by `examples/server` (mock ingestion server), per root `README.md`.
- No logo/brand assets beyond a generic Astro favicon (`apps/web/public/favicon.ico`, `favicon.svg`) — no visual identity established yet.
- No testimonials, customer names, or adoption metrics exist; do not fabricate any (PRD is pre-launch, "Draft for engineering review").

## Product Principles

1. Analytics is a dependency, not a destination — the site's tone should read like library docs (Zod, TanStack Query), not a SaaS product page.
2. Privacy-by-default is a headline differentiator, not a footnote — no PII, no fingerprinting, no cross-site tracking, ever, by default.
3. DX is a primary success metric: time-to-first-event and "does TypeScript catch my mistake" are the claims to prove, not just state.
4. Host owns the data and the UI; Landscape owns the hard mechanics (autocapture, session, batching, offline queue, schema validation, error isolation). The site must keep this boundary clear.
5. Default behavior is documented, not silent — every automatically-collected field and autocapture category is enumerable and individually toggleable; nothing is captured that isn't written down.
