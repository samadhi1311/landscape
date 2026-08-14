[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / track

# Function: track()

> **track**(`name`, `properties?`): [`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`

Records a custom event via the active client. No-ops when [init](init.md) has not been called.
`$`-prefixed names are reserved for built-ins. Returns `undefined` when consent is denied
or a `validator` rejects the event.

## Parameters

### name

`string`

### properties?

[`EventProperties`](../type-aliases/EventProperties.md)

## Returns

[`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`
