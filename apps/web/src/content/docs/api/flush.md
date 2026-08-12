---
title: flush
description: Force the current batch to send immediately.
section: api
order: 16
verb: flush
---

## Signature

```ts
function flush(): Promise<void>
```

Flushes the in-memory batch and attempts to upload the durable event queue.

## Example

```ts
import { flush } from "@hyperreal/landscape-core";

await flush();
```

## Notes

- Batches also flush on size threshold, interval, `pagehide`, and `visibilitychange` → hidden.
- Transport order: `sendBeacon` → `fetch` with `keepalive` → standard `fetch`.
- Failures leave events in the EventStore; the retry scheduler drains later.
