---
title: reset
description: Clear visitor, session, user identity, and the durable event queue.
section: api
order: 17
verb: reset
---

## Reset identity

```ts
import { reset } from "@hyperreal/landscape-core";

reset();
```

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>Call this on logout. Call <code>init</code> first. Module-level <code>reset</code> no-ops when no client exists.</p>
</aside>

## Signature

```ts
function reset(): void
```

## What it clears

- `userId`
- visitor id
- session id
- durable event queue
- retry scheduler backoff

## What it does not clear

- consent (call `setConsent` separately)
- timers and autocapture listeners (the client keeps running)
- `endpoint` / config

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>To tear down a client, call instance <code>destroy()</code>. It stops timers and listeners and does not clear stored identity. A second <code>init</code> calls <code>destroy()</code> on the previous singleton first.</p>
</aside>
