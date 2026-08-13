[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [zod](../README.md) / generateContractZod

# Function: generateContractZod()

> **generateContractZod**\<`TSchemas`\>(`defined`): [`EventContract`](../interfaces/EventContract.md)

Introspects Zod event schemas into a JSON Schema contract (PRD §9.1).
Uses Zod 4's native `z.toJSONSchema()`.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`ZodEventSchemaMap`](../type-aliases/ZodEventSchemaMap.md)

## Parameters

### defined

[`DefinedZodEvents`](../interfaces/DefinedZodEvents.md)\<`TSchemas`\>

## Returns

[`EventContract`](../interfaces/EventContract.md)
