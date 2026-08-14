[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / HttpTransport

# Class: HttpTransport

sendBeacon → fetch(keepalive) → fetch (PRD §15.4); batch-context dedup per §15.5

## Implements

- [`Transport`](../interfaces/Transport.md)

## Constructors

### Constructor

> **new HttpTransport**(`endpoint`): `HttpTransport`

#### Parameters

##### endpoint

`string`

#### Returns

`HttpTransport`

## Methods

### send()

> **send**(`batch`): `Promise`\<`void`\>

#### Parameters

##### batch

[`LandscapeEvent`](../interfaces/LandscapeEvent.md)[]

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`Transport`](../interfaces/Transport.md).[`send`](../interfaces/Transport.md#send)
