[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-core](../README.md) / track

# Function: track()

> **track**(`name`, `properties?`): [`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`

Records an event through the active client. No-ops if `init()` has not been called.

## Parameters

### name

`string`

Event name (`$`-prefixed names are reserved for built-ins).

### properties?

[`EventProperties`](../type-aliases/EventProperties.md)

Arbitrary JSON-serializable event properties.

## Returns

[`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`

The recorded event, or `undefined` if consent is denied, validation failed, or no client is initialized.

## Example

```ts
track("button_clicked", { id: "cta" });
```
