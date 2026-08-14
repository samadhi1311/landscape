[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / Plugin

# Interface: Plugin

First-party or host-supplied plugin with optional lifecycle hooks.

## Properties

### name

> **name**: `string`

## Methods

### onAfterTrack()?

> `optional` **onAfterTrack**(`event`): `void`

#### Parameters

##### event

[`LandscapeEvent`](LandscapeEvent.md)

#### Returns

`void`

***

### onBeforeTrack()?

> `optional` **onBeforeTrack**(`event`): [`LandscapeEvent`](LandscapeEvent.md) \| `null` \| `undefined`

#### Parameters

##### event

[`LandscapeEvent`](LandscapeEvent.md)

#### Returns

[`LandscapeEvent`](LandscapeEvent.md) \| `null` \| `undefined`

***

### onError()?

> `optional` **onError**(`err`, `source`): `void`

#### Parameters

##### err

`unknown`

##### source

`string`

#### Returns

`void`

***

### onFlush()?

> `optional` **onFlush**(`batch`): `void`

#### Parameters

##### batch

[`LandscapeEvent`](LandscapeEvent.md)[]

#### Returns

`void`

***

### onInit()?

> `optional` **onInit**(`ctx`): `void`

#### Parameters

##### ctx

[`PluginContext`](PluginContext.md)

#### Returns

`void`
