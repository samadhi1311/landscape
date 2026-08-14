[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / ConfigStorage

# Class: ConfigStorage

Tiny config store for visitor ID, session, and consent (PRD §5.6).
Degrades localStorage → sessionStorage → in-memory (PRD §5 / plan §2.2).
Never used for the event queue.

## Implements

- [`StorageAdapter`](../interfaces/StorageAdapter.md)

## Constructors

### Constructor

> **new ConfigStorage**(`prefix?`): `ConfigStorage`

#### Parameters

##### prefix?

`string` = `"landscape:"`

#### Returns

`ConfigStorage`

## Methods

### get()

> **get**(`key`): `unknown`

#### Parameters

##### key

`string`

#### Returns

`unknown`

#### Implementation of

[`StorageAdapter`](../interfaces/StorageAdapter.md).[`get`](../interfaces/StorageAdapter.md#get)

***

### remove()

> **remove**(`key`): `void`

#### Parameters

##### key

`string`

#### Returns

`void`

#### Implementation of

[`StorageAdapter`](../interfaces/StorageAdapter.md).[`remove`](../interfaces/StorageAdapter.md#remove)

***

### set()

> **set**(`key`, `value`): `void`

#### Parameters

##### key

`string`

##### value

`unknown`

#### Returns

`void`

#### Implementation of

[`StorageAdapter`](../interfaces/StorageAdapter.md).[`set`](../interfaces/StorageAdapter.md#set)
