[**Landscape API**](../../../../README.md)

***

[Landscape API](../../../../README.md) / [@hyperreal/landscape-core](../../README.md) / [index](../README.md) / LandscapeClient

# Class: LandscapeClient

Instance-style Landscape client. Prefer [init](../functions/init.md) for the singleton API.

## Constructors

### Constructor

> **new LandscapeClient**(`config?`): `LandscapeClient`

#### Parameters

##### config?

[`LandscapeConfig`](../interfaces/LandscapeConfig.md) = `{}`

#### Returns

`LandscapeClient`

## Methods

### destroy()

> **destroy**(): `void`

Stops timers and listeners. Does not clear stored identity.

#### Returns

`void`

***

### flush()

> **flush**(): `Promise`\<`void`\>

Flushes the in-memory batch and attempts to upload the durable queue.

#### Returns

`Promise`\<`void`\>

***

### getConsent()

> **getConsent**(): [`ConsentState`](../interfaces/ConsentState.md)

Returns the current consent state.

#### Returns

[`ConsentState`](../interfaces/ConsentState.md)

***

### identify()

> **identify**(`userId`, `traits?`): `void`

Associates subsequent events with a known user.

#### Parameters

##### userId

`string`

Stable host-owned user identifier.

##### traits?

[`EventProperties`](../type-aliases/EventProperties.md)

Optional traits merged into the `$identify` event.

#### Returns

`void`

#### Example

```ts
client.identify("user_123", { plan: "pro" });
```

***

### page()

> **page**(`properties?`): `void`

Emits a `$pageview` with URL/path/title when available.

#### Parameters

##### properties?

[`EventProperties`](../type-aliases/EventProperties.md)

Extra properties merged into the page view.

#### Returns

`void`

***

### registerPlugin()

> **registerPlugin**(`plugin`): `void`

Registers a plugin after init.

#### Parameters

##### plugin

[`Plugin`](../interfaces/Plugin.md)

Plugin implementing optional lifecycle hooks.

#### Returns

`void`

***

### reset()

> **reset**(): `void`

Clears visitor/session identity and the durable event queue.

#### Returns

`void`

***

### setConsent()

> **setConsent**(`state`): `void`

Updates analytics consent. When granted, drains any pending durable queue.

#### Parameters

##### state

[`ConsentState`](../interfaces/ConsentState.md)

Consent flags (`{ analytics: boolean }`).

#### Returns

`void`

#### Example

```ts
client.setConsent({ analytics: false });
```

***

### setUserProperties()

> **setUserProperties**(`traits`): `void`

Emits `$user_properties`. Does not change the user id.

#### Parameters

##### traits

[`EventProperties`](../type-aliases/EventProperties.md)

Properties on the `$user_properties` event.

#### Returns

`void`

***

### track()

> **track**(`name`, `properties?`): [`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`

Records a custom event.
`$`-prefixed names are reserved for built-ins. Returns `undefined` when
consent is denied or a `validator` rejects the event.

#### Parameters

##### name

`string`

##### properties?

[`EventProperties`](../type-aliases/EventProperties.md)

#### Returns

[`LandscapeEvent`](../interfaces/LandscapeEvent.md) \| `undefined`

***

### whenReady()

> **whenReady**(): `Promise`\<`void`\>

Resolves when the pipeline has started and any auto page view has been queued.

#### Returns

`Promise`\<`void`\>
