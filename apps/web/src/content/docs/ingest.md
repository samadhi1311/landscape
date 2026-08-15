---
title: Ingesting Events
description: Accept Landscape POST batches on your backend and persist them.
section: ingest
order: 3
---

## Handle the POST

Landscape POSTs JSON to `endpoint`. Return 2xx. Any other status is a transport error and the client retries from its durable queue.

Runnable reference: `examples/server/src/index.ts`.

```ts
app.post("/events", (req, res) => {
  const batch = Array.isArray(req.body?.events) ? req.body.events : [];
  const context =
    req.body?.context && typeof req.body.context === "object" && !Array.isArray(req.body.context)
      ? req.body.context
      : {};

  for (const event of batch) {
    const merged = { ...event, properties: { ...context, ...(event.properties ?? {}) } };
    // persist merged (see Persist below)
  }
  res.status(202).json({ accepted: batch.length });
});
```

<aside class="docs-note">
<i class="ph ph-info" aria-hidden="true"></i>
<p><code>@hyperreal/landscape-server</code> emits events from Node or edge. It does not receive these browser batches. See <a href="/docs/framework/server">Server</a>.</p>
</aside>

## Wire format

`HttpTransport` (`packages/core/src/transport/http.ts`) sends:

```ts
{ events: LandscapeEvent[], context?: EventProperties }
```

Static per-page metadata that is identical across the batch is hoisted into `context`. Merge it back on ingest:

```ts
properties: { ...context, ...event.properties }
```

Each event has `id`, `name`, `properties`, `timestamp`, `sessionId`, `visitorId`, and optionally `userId` and `schemaVersion`.

## Point the client at the route

Same origin (proxy `/api` to your API). `sendBeacon` works. No CORS:

```ts
init({ endpoint: "/api/events" });
```

Split SPA and API. Lock CORS to the SPA origin:

```ts
init({ endpoint: "https://api.example.com/events" });
```

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p>Do not use <code>Access-Control-Allow-Origin: *</code>. <code>sendBeacon</code> sends credentials, so a wildcard origin fails. Echo the request origin. <code>examples/server</code> uses <code>cors({ origin: true, credentials: true })</code>.</p>
</aside>

Delivery order: `sendBeacon`, then `fetch({ keepalive: true })`, then `fetch`. `sendBeacon` reports success when the browser queues the request. It does not read the HTTP status. Non-2xx on that path is not retried. Default `HttpTransport` sets only `Content-Type: application/json`.

## Other frameworks

Parse `{ events, context? }`, merge context, validate, persist, return 2xx.

- Nest: `@Post("events")` `@HttpCode(202)`
- Hono: `app.post("/events", async (c) => { const body = await c.req.json(); ... return c.json({ accepted }, 202) })`
- Next.js App Router: `app/api/events/route.ts` exporting `POST`

### Spring Boot

```java
@PostMapping("/events")
@ResponseStatus(HttpStatus.ACCEPTED)
public Map<String, Integer> ingest(@RequestBody Map<String, Object> body) {
  List<Map<String, Object>> batch = (List<Map<String, Object>>) body.getOrDefault("events", List.of());
  Map<String, Object> context = (Map<String, Object>) body.getOrDefault("context", Map.of());
  for (Map<String, Object> event : batch) {
    Map<String, Object> properties = new HashMap<>(context);
    properties.putAll((Map<String, Object>) event.getOrDefault("properties", Map.of()));
    event.put("properties", properties);
    // persist event
  }
  return Map.of("accepted", batch.size());
}
```

### Flask

```python
@app.post("/events")
def ingest():
    body = request.get_json(silent=True) or {}
    batch = body.get("events") if isinstance(body.get("events"), list) else []
    context = body.get("context") if isinstance(body.get("context"), dict) else {}
    for event in batch:
        properties = {**context, **(event.get("properties") or {})}
        event["properties"] = properties
        # persist event
    return {"accepted": len(batch)}, 202
```

## Requirements

- Serve the route over HTTPS in production.
- Cap JSON body size. The example uses 1 MB (`express.json({ limit: "1mb" })`).
- Rate-limit the route. Anyone who can load the page can POST the same JSON.
- Treat `userId` and traits as untrusted client input.
- Cookie, CSRF, or ingest tokens need a custom `Transport`. `HttpTransport` does not add auth headers.

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p>The in-memory <code>GET /events</code> in <code>examples/server</code> is for localhost only. Do not expose an event dump in production.</p>
</aside>

## Persist

You own the database. Landscape does not ship storage.

Merge `context` into `properties`, then insert. Return 202 only after a successful write. Client `id` values repeat on retry, so ignore duplicates.

Postgres:

```sql
CREATE TABLE events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  user_id TEXT,
  schema_version TEXT,
  properties JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX events_timestamp_desc ON events (timestamp DESC);
CREATE INDEX events_name_timestamp_desc ON events (name, timestamp DESC);
CREATE INDEX events_visitor_timestamp_desc ON events (visitor_id, timestamp DESC);
```

```sql
INSERT INTO events (id, name, timestamp, session_id, visitor_id, user_id, schema_version, properties)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
ON CONFLICT (id) DO NOTHING;
```

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p><code>received_at</code> is server time. Do not rely only on client <code>timestamp</code>. Treat <code>userId</code> as untrusted. Cap body size as above.</p>
</aside>

## Query

<aside class="docs-note">
<i class="ph ph-shield-check" aria-hidden="true"></i>
<p>Do not serve the raw event log to the browser. Auth read routes the same way as the rest of your app.</p>
</aside>

Prefer small aggregates: counts by `name` in a time window, `$pageview` by `$path`, distinct `visitor_id`.

Top paths:

```sql
SELECT properties->>'$path' AS path, count(*) AS views
FROM events
WHERE name = '$pageview'
  AND timestamp >= $1
GROUP BY 1
ORDER BY views DESC
LIMIT 20;
```

## Display

Fetch aggregates on the server. Use the client only for charts or filters. A first screen: pageviews over time, top paths, recent `$click` tags, a capped recent-events table.

<aside class="docs-note">
<i class="ph ph-warning-circle" aria-hidden="true"></i>
<p>Show empty and loading states. Do not invent numbers. Do not render raw <code>properties</code> unfiltered. They can include paths, titles, and optional click <code>text</code>.</p>
</aside>

```ts
export default async function UsagePage() {
  const res = await fetch(`${process.env.API_ORIGIN}/stats/paths`, { cache: "no-store" });
  const { paths } = (await res.json()) as { paths: { path: string; views: number }[] };

  if (!paths.length) return <p>No pageviews yet.</p>;

  return (
    <table>
      <tbody>
        {paths.map((row) => (
          <tr key={row.path}>
            <td>{row.path}</td>
            <td>{row.views}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

<aside class="docs-note">
<i class="ph ph-database" aria-hidden="true"></i>
<p>You store the rows. You render them. Landscape only collected the batch.</p>
</aside>

`endpoint` and `transport`: [init](/docs/api/init).
