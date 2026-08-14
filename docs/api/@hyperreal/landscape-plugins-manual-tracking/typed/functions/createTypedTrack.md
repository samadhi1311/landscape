[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-plugins-manual-tracking](../../README.md) / [typed](../README.md) / createTypedTrack

# Function: createTypedTrack()

> **createTypedTrack**\<`T`\>(`source`, `_events`): (...`args`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`

Narrows a `track` function to a schema registry's `trackArgs` tuple.
Pass a Landscape client or the deprecated manual-tracking shim, plus
the result of `defineEvents` / `defineEventsZod`.

## Type Parameters

### T

`T` *extends* `object`

## Parameters

### source

#### track

(`name`, `properties?`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`

### \_events

`T`

## Returns

(...`args`) => [`LandscapeEvent`](../../../landscape-core/interfaces/LandscapeEvent.md) \| `undefined`
