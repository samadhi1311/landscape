[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [index](../README.md) / DefinedEvents

# Interface: DefinedEvents\<TSchemas\>

Result of [defineEvents](../functions/defineEvents.md): schemas, version, and a core-compatible validator.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`EventSchemaMap`](../type-aliases/EventSchemaMap.md)

## Properties

### schemas

> **schemas**: `TSchemas`

***

### schemaVersion

> **schemaVersion**: `string`

***

### trackArgs

> **trackArgs**: \{ \[K in string \| number \| symbol\]: \[name: K, properties: InferOutput\<TSchemas\[K\]\> extends EventProperties ? InferOutput : EventProperties\] \}\[keyof `TSchemas`\]

***

### validator

> **validator**: [`Validator`](../../../landscape-core/index/interfaces/Validator.md)\<\{ `name`: keyof `TSchemas` & `string`; `properties`: [`EventProperties`](../../../landscape-core/index/type-aliases/EventProperties.md); `schemaVersion`: `string`; \}\>
