[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-core](../README.md) / ConfigStorage

# Class: ConfigStorage

Tiny localStorage-backed store for config-only values (visitor ID, session, consent).
Never used for the event queue (PRD §5.6).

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
