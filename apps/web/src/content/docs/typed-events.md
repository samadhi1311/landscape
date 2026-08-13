---
title: Typed events
description: Validate custom events with Valibot or Zod and attach a schema version.
section: getting-started
order: 4
---

## Validate with Valibot

```bash
pnpm add @hyperreal/landscape-core @hyperreal/landscape-schema @hyperreal/landscape-plugins-manual-tracking
```

```ts
import { init } from "@hyperreal/landscape-core";
import { defineEvents, generateContract, v } from "@hyperreal/landscape-schema";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";
import { createTypedTrack } from "@hyperreal/landscape-plugins-manual-tracking/typed";

const events = defineEvents({
  signed_up: v.object({ plan: v.string() }),
});

const manual = manualTrackingPlugin();
init({
  endpoint: "/api/events",
  plugins: [manual.plugin],
  validator: events.validator,
});

const track = createTypedTrack(manual, events);
track("signed_up", { plan: "pro" });

const contract = generateContract(events);
```

`defineEvents` lives in `packages/schema/src/index.ts`. `schemaVersion` defaults to `"1"`. Validated events include that version on the payload.

## Validate with Zod

```ts
import { defineEventsZod, generateContractZod, z } from "@hyperreal/landscape-schema/zod";

const events = defineEventsZod({
  signed_up: z.object({ plan: z.string() }),
});
```

Pass `events.validator` to `init`. Use `generateContractZod` for the JSON Schema contract. `createTypedTrack` accepts either registry.

## Defaults

| Setting | Default |
|---|---|
| `schemaVersion` | `"1"` |
| Validator target | custom (non-`$`) event names only |
| Invalid event | dropped; `onError` called with the parse error; public API does not throw |

`$pageview`, `$click`, `$identify`, and other `$` events skip the validator.

Unknown custom names fail validation when a registry is installed. Without a `validator`, any custom name is accepted.

## Generate a contract

`generateContract` / `generateContractZod` return `{ schemaVersion, events }` JSON Schema. Use it in ingest docs or OpenAPI `components.schemas`.
