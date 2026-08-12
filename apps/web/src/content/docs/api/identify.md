---
title: identify
description: Associate subsequent events with a known user id and traits.
section: api
order: 12
verb: identify
---

## Signature

```ts
function identify(userId: string, traits?: EventProperties): void
```

Associates subsequent events with a known user and emits an `$identify` event with the merged traits.

## Example

```ts
import { identify } from "@hyperreal/landscape-core";

identify("user_123", { plan: "pro", role: "admin" });
```

## Notes

- `userId` should be a stable host-owned identifier.
- Traits are stored on the client and merged into later identifies / user-property updates.
- No-ops when consent is denied or `init` has not run.
