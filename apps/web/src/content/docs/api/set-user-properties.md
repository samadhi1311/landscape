---
title: setUserProperties
description: Emit a $user_properties event without changing userId.
section: api
order: 14
verb: setUserProperties
---

## Update traits

```ts
import { setUserProperties } from "@hyperreal/landscape-core";

setUserProperties({ plan: "enterprise", seats: 10 });
```

Call `init` first. Module-level `setUserProperties` no-ops when no client exists.

## Signature

```ts
function setUserProperties(traits: EventProperties): void
```

## Behavior

Emits `$user_properties` with `traits`. Does not change `userId`.

No-ops when consent is denied.

To assign or change the user id, call [identify](/docs/api/identify).
