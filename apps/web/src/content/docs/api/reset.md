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

Call this on logout. Call `init` first. Module-level `reset` no-ops when no client exists.

## Signature

```ts
function reset(): void
```

## What it clears

- `userId` and stored user traits
- visitor id
- session id
- durable event queue
- retry scheduler backoff

## What it does not clear

- consent (call `setConsent` separately)
- timers and autocapture listeners (the client keeps running)
- `endpoint` / config

To tear down a client, call instance `destroy()`. `destroy()` stops timers and listeners and does not clear stored identity. A second `init` calls `destroy()` on the previous singleton first.
