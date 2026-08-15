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

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>Call <code>init</code> first. Module-level <code>setConsent</code> no-ops when no client exists.</p>
</aside>

## Signature

```ts
function setConsent(state: ConsentState): void

interface ConsentState {
  analytics: boolean;
}
```

## Defaults

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p><code>defaultConsent</code> on <code>init</code> is <code>true</code>. That value is used until consent is stored.</p>
</aside>

Consent is persisted in config storage under the key `consent` (`packages/core/src/consent.ts`).

## Behavior

When `analytics` is `false`, the pipeline does not emit, write the durable queue, or send analytics requests.

When `analytics` becomes `true`, Landscape drains the durable queue.

Read state with `getClient()?.getConsent()` or `client.getConsent()`.
