---
title: flush
description: Send the in-memory batch and attempt to upload the durable queue.
section: api
order: 16
verb: flush
---

## Flush now

```ts
import { flush } from "@hyperreal/landscape-core";

await flush();
```

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p>Call <code>init</code> first. Module-level <code>flush</code> no-ops when no client exists.</p>
</aside>

## Signature

```ts
function flush(): Promise<void>
```

Waits until the client is ready, flushes the in-memory batch, then uploads the durable queue.

## Automatic flushes

Batches also flush when:

- the buffer reaches `batchSize` (default `10`)
- `flushIntervalMs` elapses (default `5000`)
- `pagehide` fires
- `visibilitychange` moves the document to `hidden`

## Transport and failures

`HttpTransport` tries `sendBeacon`, then `fetch` with `keepalive`, then `fetch`.

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p><code>sendBeacon</code> reports success when the browser queues the request. It does not read the HTTP status. <code>fetch</code> treats non-2xx as a transport error.</p>
</aside>

Failed sends leave events in the event store. The retry scheduler drains later (`retryBaseMs` default `1000`, `retryMaxMs` default `60000`). Offline (`navigator.onLine === false`) skips upload and schedules retry.
