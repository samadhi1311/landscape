[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [index](../README.md) / defineEvents

# Function: defineEvents()

> **defineEvents**\<`TSchemas`\>(`schemas`, `options?`): [`DefinedEvents`](../interfaces/DefinedEvents.md)\<`TSchemas`\>

Builds a typed event registry and [Validator](../../../landscape-core/index/interfaces/Validator.md) from Valibot schemas.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`EventSchemaMap`](../type-aliases/EventSchemaMap.md)

## Parameters

### schemas

`TSchemas`

Event name → Valibot object schema map.

### options?

#### schemaVersion?

`string`

Attached to validated events. Default: `"1"`.

## Returns

[`DefinedEvents`](../interfaces/DefinedEvents.md)\<`TSchemas`\>
