[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [index](../README.md) / defineEvent

# Function: defineEvent()

> **defineEvent**\<`TName`, `TSchema`\>(`name`, `schema`, `options?`): [`DefinedEvents`](../interfaces/DefinedEvents.md)\<`Record`\<`TName`, `TSchema`\>\>

Convenience wrapper for a single named Valibot event schema.

## Type Parameters

### TName

`TName` *extends* `string`

### TSchema

`TSchema` *extends* `AnySchema`

## Parameters

### name

`TName`

Event name.

### schema

`TSchema`

Valibot schema for the event properties.

### options?

#### schemaVersion?

`string`

## Returns

[`DefinedEvents`](../interfaces/DefinedEvents.md)\<`Record`\<`TName`, `TSchema`\>\>
