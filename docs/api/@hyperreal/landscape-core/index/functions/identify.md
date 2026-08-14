[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / identify

# Function: identify()

> **identify**(`userId`, `traits?`): `void`

Associates subsequent events with a known user via the active client.

## Parameters

### userId

`string`

Stable host-owned user identifier.

### traits?

[`EventProperties`](../type-aliases/EventProperties.md)

Optional traits merged into the `$identify` event.

## Returns

`void`

## Example

```ts
identify("user_123", { plan: "pro" });
```
