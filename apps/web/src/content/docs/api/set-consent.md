---
title: setConsent
description: Gate the analytics pipeline on user consent.
section: api
order: 15
verb: setConsent
---

## Signature

```ts
function setConsent(state: ConsentState): void
```

```ts
interface ConsentState {
  analytics: boolean;
}
```

Updates analytics consent. When `analytics` is `false`, the pipeline does not store or send events. When it becomes `true`, Landscape drains any pending durable queue.

## Example

```ts
import { setConsent } from "@hyperreal/landscape-core";

setConsent({ analytics: false });
// … after the user accepts …
setConsent({ analytics: true });
```

## Notes

- Default when nothing is stored: `defaultConsent` on `init` (defaults to `true`).
- Read current state with `getClient()?.getConsent()` or the instance `getConsent()` method.
- Denied consent: no IndexedDB queue writes and no network for analytics.
