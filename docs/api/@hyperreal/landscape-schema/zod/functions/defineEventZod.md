[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [zod](../README.md) / defineEventZod

# Function: defineEventZod()

> **defineEventZod**\<`TName`, `TSchema`\>(`name`, `schema`, `options?`): [`DefinedZodEvents`](../interfaces/DefinedZodEvents.md)\<`Record`\<`TName`, `TSchema`\>\>

Convenience wrapper for a single named Zod event schema.

## Type Parameters

### TName

`TName` *extends* `string`

### TSchema

`TSchema` *extends* `AnyZodSchema`

## Parameters

### name

`TName`

Event name.

### schema

`TSchema`

Zod schema for the event properties.

### options?

#### schemaVersion?

`string`

## Returns

[`DefinedZodEvents`](../interfaces/DefinedZodEvents.md)\<`Record`\<`TName`, `TSchema`\>\>
