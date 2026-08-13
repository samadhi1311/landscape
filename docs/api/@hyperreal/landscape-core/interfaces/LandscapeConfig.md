[**Landscape API**](../../../README.md)

***

[Landscape API](../../../README.md) / [@hyperreal/landscape-core](../README.md) / LandscapeConfig

# Interface: LandscapeConfig

Configuration for [LandscapeClient](../classes/LandscapeClient.md) / [init](../functions/init.md).

## Properties

### autocapture?

> `optional` **autocapture?**: [`CollectAutocaptureConfig`](../type-aliases/CollectAutocaptureConfig.md)

Toggle autocapture categories. Defaults to all enabled.
Pass `false` to disable all, or a partial map to disable specific categories.
`pageViews: false` also suppresses the initial `$pageview` (same as `autoPageViews: false`).

***

### autoPageViews?

> `optional` **autoPageViews?**: `boolean`

Emit `$pageview` on init when `window` is available. Default: `true`.

***

### batchSize?

> `optional` **batchSize?**: `number`

Max events per batch before flush. Default: `10`.

***

### captureElementText?

> `optional` **captureElementText?**: `boolean`

Include element `innerText` on click/rage-click events. Default: `false`.

***

### collectMetadata?

> `optional` **collectMetadata?**: [`CollectMetadataConfig`](../type-aliases/CollectMetadataConfig.md)

Toggle automatic metadata collectors. Defaults to all enabled.
Pass `false` to disable all, or a partial map to disable specific collectors.

***

### country?

> `optional` **country?**: `string`

Host-supplied pre-resolved country (e.g. SSR from a CDN header); short-circuits timezone/locale fallback.

***

### debug?

> `optional` **debug?**: `boolean`

Log autocapture events via `console.debug`. Default: `false`.

***

### defaultConsent?

> `optional` **defaultConsent?**: `boolean`

Default analytics consent when none is stored. Defaults to `true`.

***

### downloadExtensions?

> `optional` **downloadExtensions?**: `string`[]

File extensions treated as `$file_download` targets.
Default: `pdf`, `zip`, `doc`, `docx`, `xls`, `xlsx`, `csv`, `dmg`, `exe`, `pkg`.

***

### endpoint?

> `optional` **endpoint?**: `string`

Host ingestion URL. Used by the default [HttpTransport](../classes/HttpTransport.md).

***

### enrichers?

> `optional` **enrichers?**: [`Enricher`](Enricher.md)[]

Custom enrichers run after built-in metadata, before plugins.

***

### eventStore?

> `optional` **eventStore?**: [`EventStore`](EventStore.md)

Durable event store. Defaults to IndexedDB with memory fallback.

***

### flushIntervalMs?

> `optional` **flushIntervalMs?**: `number`

Interval flush cadence in ms. Default: `5000`.

***

### maxEventAgeMs?

> `optional` **maxEventAgeMs?**: `number`

Drop persisted events older than this. Default: 7 days.

***

### maxQueueSize?

> `optional` **maxQueueSize?**: `number`

Max durable queue size before oldest eviction. Default: `200`.

***

### maxSessionMs?

> `optional` **maxSessionMs?**: `number`

Hard max session duration. Default: 24 hours.

***

### onError?

> `optional` **onError?**: (`error`, `source`) => `void`

Host error sink; public API never throws into the host app.

#### Parameters

##### error

`unknown`

##### source

`string`

#### Returns

`void`

***

### pluginCircuitBreakerThreshold?

> `optional` **pluginCircuitBreakerThreshold?**: `number`

Consecutive plugin errors before circuit-break. Default: `3`.

***

### plugins?

> `optional` **plugins?**: [`Plugin`](Plugin.md)[]

Plugins registered at init.

***

### redactPath?

> `optional` **redactPath?**: [`PathRedactor`](../type-aliases/PathRedactor.md)

Opt-in PII path stripping for `$path` and click `href` pathnames (identity / no-op by default).

***

### retryBaseMs?

> `optional` **retryBaseMs?**: `number`

Retry backoff base in ms. Default: `1000`.

***

### retryMaxMs?

> `optional` **retryMaxMs?**: `number`

Retry backoff cap in ms. Default: `60000`.

***

### sessionTimeoutMs?

> `optional` **sessionTimeoutMs?**: `number`

Inactivity timeout that ends a session. Default: 30 minutes.

***

### storage?

> `optional` **storage?**: [`StorageAdapter`](StorageAdapter.md)

Config-only KV store (visitor/session/consent). Never used for the event queue.

***

### transport?

> `optional` **transport?**: [`Transport`](Transport.md)

Custom transport. Overrides `endpoint` when provided.

***

### validator?

> `optional` **validator?**: [`Validator`](Validator.md)\<`unknown`\>

Optional schema validator for non-`$`-prefixed events.
