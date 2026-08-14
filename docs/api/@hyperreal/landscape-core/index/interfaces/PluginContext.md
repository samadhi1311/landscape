[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / PluginContext

# Interface: PluginContext

Context passed to plugins during `onInit`.

## Properties

### getConsent

> **getConsent**: () => [`ConsentState`](ConsentState.md)

#### Returns

[`ConsentState`](ConsentState.md)

***

### track

> **track**: (`name`, `properties?`) => [`LandscapeEvent`](LandscapeEvent.md) \| `undefined`

#### Parameters

##### name

`string`

##### properties?

[`EventProperties`](../type-aliases/EventProperties.md)

#### Returns

[`LandscapeEvent`](LandscapeEvent.md) \| `undefined`
