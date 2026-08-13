---
title: setUserProperties
description: Merge traits on the current user without changing userId.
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

Merges `traits` into stored user traits and emits `$user_properties` with those traits. Does not change `userId`.

No-ops when consent is denied.

To assign or change the user id, call [identify](/docs/api/identify).
