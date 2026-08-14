[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / EventStore

# Interface: EventStore

Async durable store for the event queue (IndexedDB primary, memory fallback).

## Methods

### add()

> **add**(`events`): `Promise`\<`void`\>

#### Parameters

##### events

[`LandscapeEvent`](LandscapeEvent.md)[]

#### Returns

`Promise`\<`void`\>

***

### clear()

> **clear**(): `Promise`\<`void`\>

#### Returns

`Promise`\<`void`\>

***

### count()

> **count**(): `Promise`\<`number`\>

#### Returns

`Promise`\<`number`\>

***

### getAll()

> **getAll**(): `Promise`\<[`LandscapeEvent`](LandscapeEvent.md)[]\>

#### Returns

`Promise`\<[`LandscapeEvent`](LandscapeEvent.md)[]\>

***

### removeByIds()

> **removeByIds**(`ids`): `Promise`\<`void`\>

#### Parameters

##### ids

`string`[]

#### Returns

`Promise`\<`void`\>
