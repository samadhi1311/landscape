[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / MemoryStorage

# Class: MemoryStorage

In-memory KV store used as config-storage fallback.

## Implements

- [`StorageAdapter`](../interfaces/StorageAdapter.md)

## Constructors

### Constructor

> **new MemoryStorage**(): `MemoryStorage`

#### Returns

`MemoryStorage`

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
