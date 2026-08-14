[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-react](../../README.md) / [index](../README.md) / LandscapeProviderProps

# Interface: LandscapeProviderProps

Props for [LandscapeProvider](../functions/LandscapeProvider.md).

## Properties

### children

> **children**: `ReactNode`

***

### client?

> `optional` **client?**: [`LandscapeClient`](../../../landscape-core/index/classes/LandscapeClient.md)

Optional pre-built client; provider will not destroy it on unmount.

***

### config?

> `optional` **config?**: [`LandscapeConfig`](../../../landscape-core/index/interfaces/LandscapeConfig.md)

Config used when no `client` is supplied. `autocapture.pageViews` defaults to `false` here.
