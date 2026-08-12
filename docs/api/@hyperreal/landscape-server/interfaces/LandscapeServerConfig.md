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

> `optional` **defaultProperties?**: `any`

Properties merged into every tracked event.

***

### endpoint?

> `optional` **endpoint?**: `string`

Host ingestion URL. Used by the default HttpTransport.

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

> `optional` **transport?**: `any`

Custom transport. Overrides `endpoint` when provided.

***

### validator?

> `optional` **validator?**: `any`

Optional schema validator for non-`$`-prefixed events.
