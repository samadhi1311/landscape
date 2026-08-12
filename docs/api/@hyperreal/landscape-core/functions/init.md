[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-core](../README.md) / init

# Function: init()

> **init**(`config?`): [`LandscapeClient`](../classes/LandscapeClient.md)

Creates (or replaces) the singleton Landscape client.

## Parameters

### config?

[`LandscapeConfig`](../interfaces/LandscapeConfig.md) = `{}`

Client configuration.

## Returns

[`LandscapeClient`](../classes/LandscapeClient.md)

The active [LandscapeClient](../classes/LandscapeClient.md).

## Example

```ts
import { init, track } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
track("signed_up", { plan: "pro" });
```
