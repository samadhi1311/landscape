---
title: identify
description: Attach a user id to later events and emit an $identify event.
section: api
order: 12
verb: identify
---

## Identify a user

```ts
import { identify } from "@hyperreal/landscape-core";

identify("user_123", { plan: "pro", role: "admin" });
```

Call `init` first. Module-level `identify` no-ops when no client exists.

## Signature

```ts
function identify(userId: string, traits?: EventProperties): void
```

## Behavior

- Sets `userId` on the client. Later events include that `userId`.
- Merges `traits` into stored user traits.
- Emits `$identify` with `{ userId, ...traits }`.
- No-ops when consent is denied.

`userId` is a stable identifier you own. Treat it as untrusted once it reaches your ingest route.
