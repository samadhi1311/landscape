[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-schema](../../README.md) / [index](../README.md) / generateContract

# Function: generateContract()

> **generateContract**\<`TSchemas`\>(`defined`): [`EventContract`](../interfaces/EventContract.md)

Introspects Valibot event schemas into a JSON Schema contract (PRD §9.1).
Suitable for docs or host ingestion OpenAPI `components.schemas`.

## Type Parameters

### TSchemas

`TSchemas` *extends* [`EventSchemaMap`](../type-aliases/EventSchemaMap.md)

## Parameters

### defined

[`DefinedEvents`](../interfaces/DefinedEvents.md)\<`TSchemas`\>

## Returns

[`EventContract`](../interfaces/EventContract.md)
