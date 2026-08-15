---
title: Server
description: Emit events from Node or edge with createServerClient.
section: framework
order: 7
---

## Create a client

```bash
pnpm add @hyperreal/landscape-server
```

```ts
import { createServerClient } from "@hyperreal/landscape-server";

const landscape = createServerClient({ endpoint: "https://api.example.com/events" });

landscape.track("invoice_paid", { amount: 49 }, { userId: "user_123" });
await landscape.flush();
```

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p><code>createServerClient</code> (<code>packages/server/src/index.ts</code>) batches in memory and POSTs via <code>HttpTransport</code>. It does not receive browser batches. Handle those on <a href="/docs/ingest">Ingesting Events</a>.</p>
</aside>

## Per-request context

```ts
landscape.track(
  "api_called",
  { route: "/checkout" },
  {
    visitorId: "vis_123",
    sessionId: "ses_123",
    userId: "user_123",
    headers: { "cf-ipcountry": "LK" },
    timeZone: "Asia/Colombo",
    locale: "en-LK",
  },
);
```

When `visitorId` or `sessionId` is omitted, the client uses ids created at construction. Pass request-scoped ids to correlate with the browser client.

Country is resolved from CDN headers (`CF-IPCountry`, `x-vercel-ip-country`, `CloudFront-Viewer-Country`, `Fastly-Geo-Country-Code`), then timezone, then locale. Add names with `countryHeaders`.

## Defaults

| Option | Default |
|---|---|
| `batchSize` | `10` |
| `flushIntervalMs` | `5000` |
| `defaultProperties` | none; merged into every event when set |
| Persistence | in-memory buffer only |
| Autocapture / consent | not included |

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p>Without <code>endpoint</code> or <code>transport</code>, sends are no-ops.</p>
</aside>

## Shut down

```ts
await landscape.shutdown();
```

Stops the interval timer and flushes remaining events. Call this on process exit.

Failed `flush` puts the batch back on the buffer and rethrows after `onError`.
