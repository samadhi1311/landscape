[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [zod](../README.md) / defineEventsZod

# Function: defineEventsZod()

> **defineEventsZod**\<`TSchemas`\>(`schemas`, `options?`): [`DefinedZodEvents`](../interfaces/DefinedZodEvents.md)\<`TSchemas`\>

Builds a typed event registry and [Validator](../../../landscape-core/index/interfaces/Validator.md) from Zod schemas.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`ZodEventSchemaMap`](../type-aliases/ZodEventSchemaMap.md)

## Parameters

### schemas

`TSchemas`

Event name → Zod schema map.

### options?

#### schemaVersion?

`string`

Attached to validated events. Default: `"1"`.

## Returns

[`DefinedZodEvents`](../interfaces/DefinedZodEvents.md)\<`TSchemas`\>
