[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-server](../README.md) / LandscapeServerClient

# Class: LandscapeServerClient

Lightweight Node/edge client for server-side event emission.
Batches in memory and flushes via transport; no browser persistence.

## Constructors

### Constructor

> **new LandscapeServerClient**(`config?`): `LandscapeServerClient`

#### Parameters

##### config?

[`LandscapeServerConfig`](../interfaces/LandscapeServerConfig.md) = `{}`

#### Returns

`LandscapeServerClient`

## Methods

### flush()

> **flush**(): `Promise`\<`void`\>

Sends the current in-memory batch via transport.

#### Returns

`Promise`\<`void`\>

***

### shutdown()

> **shutdown**(): `Promise`\<`void`\>

Stops the interval timer and flushes remaining events.

#### Returns

`Promise`\<`void`\>

***

### track()

> **track**(`name`, `properties?`, `context?`): [`LandscapeEvent`](../../landscape-core/index/interfaces/LandscapeEvent.md) \| `undefined`

Records a server-side event.

#### Parameters

##### name

`string`

Event name.

##### properties?

[`EventProperties`](../../landscape-core/index/type-aliases/EventProperties.md) = `{}`

Event properties.

##### context?

[`ServerEventContext`](../interfaces/ServerEventContext.md) = `{}`

Optional visitor/session/user and geo hints from the request.

#### Returns

[`LandscapeEvent`](../../landscape-core/index/interfaces/LandscapeEvent.md) \| `undefined`

The recorded event, or `undefined` on validation failure.
