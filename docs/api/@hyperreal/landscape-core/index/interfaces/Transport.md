[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / Transport

# Interface: Transport

Delivers a batch of in-memory events. Implementations own their wire format;
`HttpTransport` uses `{ events, context? }` with batch-context dedup (PRD §15.5).

## Methods

### send()

> **send**(`batch`): `Promise`\<`void`\>

#### Parameters

##### batch

[`LandscapeEvent`](LandscapeEvent.md)[]

#### Returns

`Promise`\<`void`\>
