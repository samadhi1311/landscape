---
title: reset
description: Clear visitor, session, and identity state.
section: api
order: 17
verb: reset
---

## Signature

```ts
function reset(): void
```

Clears visitor and session identity, user traits / `userId`, and the durable event queue. Resets the retry scheduler.

## Example

```ts
import { reset } from "@hyperreal/landscape-core";

// e.g. on logout
reset();
```

## Notes

- Does not call `destroy()` — timers keep running on the existing client.
- Use the instance `destroy()` method only when tearing down a client entirely (e.g. replacing via a second `init`).
- Consent state is independent; call `setConsent` separately if you also need to revoke analytics.
