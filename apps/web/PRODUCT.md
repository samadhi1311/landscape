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

Landscape is a dependency, not a destination — comparable to how an ORM relates to a database, not how a SaaS analytics tool relates to an app. Where GA/Segment/Mixpanel/PostHog/Plausible are hosted platforms with their own UI, Landscape has no hosted dashboard, no ingestion service, and no UI of its own: it's the collection/pipeline layer the host application owns and builds its own dashboards on top of.

## Operating Context

- Visitors arrive to evaluate (compare vs. GA4/Segment/PostHog/Mixpanel/Plausible), then to integrate (quick-start, API reference, framework guide) and later to reference (cookbook recipes, migration guides).
- Framework-specific docs: React (MVP), with Vue/Svelte/Astro/SolidJS/Next.js/Nuxt/SvelteKit/Remix planned for V1.
- Site sits in the same pnpm/turborepo monorepo as the library packages (`packages/core`, `packages/react`, `packages/schema`) and runnable examples (`examples/vanilla`, `examples/react`, `examples/server`), which double as living documentation.

## Capabilities and Constraints

- Must document: `init()`, `track`, `identify`, `page`, `setUserProperties`, `setConsent`, `flush`, `reset` — the fixed public verb vocabulary (never expand casually).
- Quick-start must credibly demonstrate <5 minute time-to-first-event.
- API reference is generated from TSDoc in source, not hand-authored — docs content pipeline should assume this.
- Must carry migration guides from GA4, Segment, PostHog, Mixpanel.
- Must carry framework integration guides per adapter, including SSR-specific gotchas (e.g. avoiding double-counted page views on hydration).
- Must document the enumerated default-collected metadata list (PRD §5.4) accurately — this list is privacy-audited in the library itself, so docs must never imply more or less than what's actually collected.
- Constraint: this is a docs/marketing site only — it must not imply Landscape ships a hosted dashboard, ingestion endpoint, or storage layer (explicit non-goal of the product).
- Currently an unbuilt Astro starter scaffold (`apps/web`) — no content, pages, or visual system yet.

## Brand Commitments

- Provider: **hyperreal.** Product: **Landscape**.
- Package naming: `@hyperreal/landscape-core`, `-react`, `-schema`, `-server`, `-plugins-*`.
- API naming convention: verb-first functions (`track`, `identify`), noun-first types (`LandscapeEvent`, `LandscapeSession`).

## Evidence on Hand

- Full PRD at `.docs/product-requirements.md` and engineering build plan at `.docs/implementation-plan.md` — primary source for all claims above.
- Working reference implementations exist in-repo: `examples/vanilla` and `examples/react` playgrounds, each demonstrating tracking calls and a dashboard view fed by `examples/server` (mock ingestion server), per root `README.md`.
- No logo/brand assets beyond a generic Astro favicon (`apps/web/public/favicon.ico`, `favicon.svg`) — no visual identity established yet.
- No testimonials, customer names, or adoption metrics exist; do not fabricate any (PRD is pre-launch, "Draft for engineering review").

## Product Principles

1. Analytics is a dependency, not a destination — the site's tone should read like library docs (Zod, TanStack Query), not a SaaS product page.
2. Privacy-by-default is a headline differentiator, not a footnote — no PII, no fingerprinting, no cross-site tracking, ever, by default.
3. DX is a primary success metric: time-to-first-event and "does TypeScript catch my mistake" are the claims to prove, not just state.
4. Host owns the data and the UI; Landscape owns the hard mechanics (session, batching, offline queue, schema validation, error isolation). The site must keep this boundary clear.
5. Every automatically-collected field is documented and enumerable — no silent magic beyond what's written down.
