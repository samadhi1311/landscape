[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-plugins-manual-tracking](../../README.md) / [index](../README.md) / manualTrackingPlugin

# Function: manualTrackingPlugin()

> **manualTrackingPlugin**(): [`ManualTracking`](../interfaces/ManualTracking.md)

Optional custom-event surface. Register `plugin` in `init({ plugins })`, then call `track`.

## Returns

[`ManualTracking`](../interfaces/ManualTracking.md)

## Example

```ts
const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("checkout_completed", { plan: "pro" });
```
