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
    // persist merged
  }
  res.status(202).json({ accepted: batch.length });
});
```

`@hyperreal/landscape-server` emits events from Node or edge. It does not receive these browser batches. See [Server](/docs/framework/server).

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

Split SPA and API. Lock CORS to the SPA origin. Do not use `*`:

```ts
init({ endpoint: "https://api.example.com/events" });
```

`sendBeacon` uses credentials mode `include`, so `Access-Control-Allow-Origin: *` fails that path. Echo the request origin. `examples/server` uses `cors({ origin: true, credentials: true })`.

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

`endpoint` and `transport`: [init](/docs/api/init).
