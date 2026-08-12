---
title: setUserProperties
description: Update traits on the current identified user.
section: api
order: 14
verb: setUserProperties
---

## Signature

```ts
function setUserProperties(traits: EventProperties): void
```

Merges traits into the client’s user traits and emits a `$user_properties` event. Does not change the current `userId`.

## Example

```ts
import { setUserProperties } from "@hyperreal/landscape-core";

setUserProperties({ plan: "enterprise", seats: 10 });
```

## Notes

- Use [`identify`](/docs/api/identify) when assigning or changing the user id.
- No-ops when consent is denied or no client is initialized.
