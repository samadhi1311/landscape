[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / IndexedDbEventStore

# Class: IndexedDbEventStore

Primary offline event store (PRD §7.7). Falls back to memory.

## Implements

- [`EventStore`](../interfaces/EventStore.md)

## Constructors

### Constructor

> **new IndexedDbEventStore**(`dbName?`, `storeName?`): `IndexedDbEventStore`

#### Parameters

##### dbName?

`string` = `DB`

##### storeName?

`string` = `STORE`

#### Returns

`IndexedDbEventStore`

## Methods

### add()

> **add**(`events`): `Promise`\<`void`\>

#### Parameters

##### events

[`LandscapeEvent`](../interfaces/LandscapeEvent.md)[]

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`EventStore`](../interfaces/EventStore.md).[`add`](../interfaces/EventStore.md#add)

***

### clear()

> **clear**(): `Promise`\<`void`\>

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`EventStore`](../interfaces/EventStore.md).[`clear`](../interfaces/EventStore.md#clear)

***

### count()

> **count**(): `Promise`\<`number`\>

#### Returns

`Promise`\<`number`\>

#### Implementation of

[`EventStore`](../interfaces/EventStore.md).[`count`](../interfaces/EventStore.md#count)

***

### getAll()

> **getAll**(): `Promise`\<[`LandscapeEvent`](../interfaces/LandscapeEvent.md)[]\>

#### Returns

`Promise`\<[`LandscapeEvent`](../interfaces/LandscapeEvent.md)[]\>

#### Implementation of

[`EventStore`](../interfaces/EventStore.md).[`getAll`](../interfaces/EventStore.md#getall)

***

### removeByIds()

> **removeByIds**(`ids`): `Promise`\<`void`\>

#### Parameters

##### ids

`string`[]

#### Returns

`Promise`\<`void`\>

#### Implementation of

[`EventStore`](../interfaces/EventStore.md).[`removeByIds`](../interfaces/EventStore.md#removebyids)
