---
title: Getting Started
description: Install Landscape and emit your first event in under five minutes.
section: getting-started
order: 1
---

## Install

```bash
pnpm add @hyperreal/landscape-core
```

## First event

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
```

Autocapture starts immediately in the browser (clicks, forms, page views, outbound links, downloads, scroll). Custom events are optional:

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("signed_up", { plan: "pro" });
```

`endpoint` is **your** ingestion URL. Landscape POSTs batches there as `{ events, context? }` — see the wire-format note in the repo README. Until you point `endpoint` (or a custom `transport`) at something that accepts that shape, events buffer locally and retry.

## Minimal options

```ts
init({
  endpoint: "/api/events",
  batchSize: 10,
  flushIntervalMs: 5000,
  autoPageViews: true, // default: emit $pageview on init in the browser
});
```

## Typed schemas + contracts

```ts
import { defineEvents, generateContract, v } from "@hyperreal/landscape-schema";

const events = defineEvents({
  signed_up: v.object({ plan: v.string() }),
});

init({ endpoint: "/api/events", validator: events.validator });

// JSON Schema for your ingestion docs / OpenAPI components
const contract = generateContract(events);
```

Zod: `@hyperreal/landscape-schema/zod` (`defineEventsZod`, `generateContractZod`).

## Next steps

- Autocapture categories and payloads: [Autocapture](/docs/autocapture)
- React apps: [Framework · React](/docs/framework/react)
- Verb reference: [init](/docs/api/init), [track](/docs/api/track), and the rest under API
- Migrating from another product: [Migration](/docs/migration/ga4)

> Tip: run the monorepo examples (`pnpm dev`) for a mock ingestion server on port 4000 and playgrounds on 4001–4004.
