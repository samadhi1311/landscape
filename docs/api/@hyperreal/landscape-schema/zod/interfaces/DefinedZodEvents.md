[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [zod](../README.md) / DefinedZodEvents

# Interface: DefinedZodEvents\<TSchemas\>

Result of [defineEventsZod](../functions/defineEventsZod.md): schemas, version, and a core-compatible validator.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`ZodEventSchemaMap`](../type-aliases/ZodEventSchemaMap.md)

## Properties

### schemas

> **schemas**: `TSchemas`

***

### schemaVersion

> **schemaVersion**: `string`

***

### trackArgs

> **trackArgs**: \{ \[K in string \| number \| symbol\]: \[name: K, properties: output\<TSchemas\[K\]\> extends EventProperties ? output : EventProperties\] \}\[keyof `TSchemas`\]

***

### validator

> **validator**: [`Validator`](../../../landscape-core/index/interfaces/Validator.md)\<\{ `name`: keyof `TSchemas` & `string`; `properties`: [`EventProperties`](../../../landscape-core/index/type-aliases/EventProperties.md); `schemaVersion`: `string`; \}\>
