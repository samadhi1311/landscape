[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-server](../README.md) / LandscapeServerConfig

# Interface: LandscapeServerConfig

Configuration for [LandscapeServerClient](../classes/LandscapeServerClient.md).

## Properties

### batchSize?

> `optional` **batchSize?**: `number`

Max events per batch before flush. Default: `10`.

***

### countryHeaders?

> `optional` **countryHeaders?**: `string`[]

Custom CDN/proxy header names for country resolution.

***

### defaultProperties?

> `optional` **defaultProperties?**: [`EventProperties`](../../landscape-core/index/type-aliases/EventProperties.md)

Properties merged into every tracked event.

***

### endpoint?

> `optional` **endpoint?**: `string`

Host ingestion URL. Used by the default [HttpTransport](../../landscape-core/index/classes/HttpTransport.md).

***

### flushIntervalMs?

> `optional` **flushIntervalMs?**: `number`

Interval flush cadence in ms. Default: `5000`.

***

### onError?

> `optional` **onError?**: (`error`, `source`) => `void`

#### Parameters

##### error

`unknown`

##### source

`string`

#### Returns

`void`

***

### transport?

> `optional` **transport?**: [`Transport`](../../landscape-core/index/interfaces/Transport.md)

Custom transport. Overrides `endpoint` when provided.

***

### validator?

> `optional` **validator?**: [`Validator`](../../landscape-core/index/interfaces/Validator.md)\<`unknown`\>

Optional schema validator for non-`$`-prefixed events.
