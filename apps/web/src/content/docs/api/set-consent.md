---
title: setConsent
description: Allow or deny analytics capture, storage, and network.
section: api
order: 15
verb: setConsent
---

## Set consent

```ts
import { setConsent } from "@hyperreal/landscape-core";

setConsent({ analytics: false });
setConsent({ analytics: true });
```

Call `init` first. Module-level `setConsent` no-ops when no client exists.

## Signature

```ts
function setConsent(state: ConsentState): void

interface ConsentState {
  analytics: boolean;
}
```

## Defaults

`defaultConsent` on `init` is `true`. That value is used until consent is stored.

Consent is persisted in config storage under the key `consent` (`packages/core/src/consent.ts`).

## Behavior

When `analytics` is `false`, the pipeline does not emit, write the durable queue, or send analytics requests.

When `analytics` becomes `true`, Landscape drains the durable queue.

Read state with `getClient()?.getConsent()` or `client.getConsent()`.
