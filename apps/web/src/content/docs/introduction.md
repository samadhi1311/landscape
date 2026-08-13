---
title: Introduction
description: What Landscape is, what it is not, and how it fits into your application.
section: introduction
order: 0
---

Landscape is an embedded, framework-agnostic analytics library you install into your own application. It owns the hard mechanics — session, batching, offline queue, schema validation, error isolation — while you own the data and the UI.

## What it is

A type-safe event pipeline that runs in-page:

```text
DOM listeners (autocapture) / Manual track() (optional plugin)
  → Event Queue
  → Enrichment
  → Batching
  → Persistence
  → Transport
  → your ingestion endpoint
```

Public verbs stay fixed: `init`, `identify`, `page`, `setUserProperties`, `setConsent`, `flush`, `reset`. Custom `track()` lives in `@hyperreal/landscape-plugins-manual-tracking`. Packages cover the browser core (autocapture-first), optional schema contracts (Valibot/Zod), React adapters, a Node/edge server client, and first-party plugins (web vitals, error tracking, manual tracking).

## What it is not

Landscape is a dependency, not a destination. It does **not** ship:

- a hosted dashboard
- an ingestion service
- storage or warehousing

That boundary is deliberate. Tools like GA4, Segment, Mixpanel, PostHog, or Plausible operate as platforms with their own UI. Landscape is closer to how an ORM relates to a database: you wire it to your API, your database, and your own dashboards.

## Where it fits

| Surface | Package |
|---|---|
| Browser / SPA | `@hyperreal/landscape-core` |
| React | `@hyperreal/landscape-react` (+ router subpaths) |
| Typed event contracts | `@hyperreal/landscape-schema` (Valibot) or `/zod` |
| Server / edge | `@hyperreal/landscape-server` |
| Web Vitals / errors | `@hyperreal/landscape-plugins-*` |

> Privacy by default: no PII, no fingerprinting, no cross-site tracking. Automatically collected metadata and autocapture categories are enumerated — see [Autocapture](/docs/autocapture).
