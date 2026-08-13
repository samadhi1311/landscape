[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-plugins-manual-tracking](../../README.md) / [typed](../README.md) / createTypedTrack

# Function: createTypedTrack()

> **createTypedTrack**\<`T`\>(`manual`, `_events`): (...`args`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`

Narrows [ManualTracking.track](../../index/interfaces/ManualTracking.md#track) to a schema registry's `trackArgs` tuple.
Pass the result of `defineEvents` / `defineEventsZod`.

## Type Parameters

### T

`T` *extends* `object`

## Parameters

### manual

[`ManualTracking`](../../index/interfaces/ManualTracking.md)

### \_events

`T`

## Returns

(...`args`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`
