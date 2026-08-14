[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / splitBatchContext

# Function: splitBatchContext()

> **splitBatchContext**(`batch`): [`WireEnvelope`](../type-aliases/WireEnvelope.md)

Hoist batch-invariant static metadata into a shared `context` object so it is
not repeated on every event over the wire. Does not mutate the input batch.

## Parameters

### batch

[`LandscapeEvent`](../interfaces/LandscapeEvent.md)[]

## Returns

[`WireEnvelope`](../type-aliases/WireEnvelope.md)
