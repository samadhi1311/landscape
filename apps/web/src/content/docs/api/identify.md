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

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>Call <code>init</code> first. Module-level <code>identify</code> no-ops when no client exists.</p>
</aside>

## Signature

```ts
function identify(userId: string, traits?: EventProperties): void
```

## Behavior

- Sets `userId` on the client. Later events include that `userId`.
- Emits `$identify` with `{ userId, ...traits }`.
- No-ops when consent is denied.

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p><code>userId</code> is a stable identifier you own. Treat it as untrusted once it reaches your ingest route.</p>
</aside>
