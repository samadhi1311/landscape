[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-plugins-manual-tracking](../../README.md) / [index](../README.md) / ManualTracking

# Interface: ManualTracking

Plugin plus a `track()` bound after `onInit`.

## Properties

### plugin

> **plugin**: [`Plugin`](../../../landscape-core/interfaces/Plugin.md)

***

### track

> **track**: (`name`, `properties?`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`

#### Parameters

##### name

`string`

##### properties?

[`EventProperties`](../../../landscape-core/type-aliases/EventProperties.md)

#### Returns

[`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`
