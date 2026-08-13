# Landscape

Embedded, framework-agnostic analytics library by hyperreal.

## Quick start

```bash
pnpm add @hyperreal/landscape-core
```

```ts
import { init } from "@hyperreal/landscape-core";

init({ endpoint: "/api/events" });
// Clicks, forms, page views, outbound links, downloads, and scroll are captured automatically.
```

Custom events (optional):

```ts
import { init } from "@hyperreal/landscape-core";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";

const manual = manualTrackingPlugin();
init({ endpoint: "/api/events", plugins: [manual.plugin] });
manual.track("signed_up", { plan: "pro" });
```

Full API reference: [docs/api](./docs/api). React: `@hyperreal/landscape-react`.

Schema contracts (JSON Schema for host ingestion):

```ts
import { defineEvents, generateContract, v } from "@hyperreal/landscape-schema";

const events = defineEvents({ signed_up: v.object({ plan: v.string() }) });
const contract = generateContract(events); // { schemaVersion, events }
```

## Packages

| Package | Entry points |
|---|---|
| `@hyperreal/landscape-core` | `@hyperreal/landscape-core` — runtime pipeline |
| `@hyperreal/landscape-schema` | `@hyperreal/landscape-schema` — Valibot event contracts (`defineEvents`, `defineEvent`, `assertBackwardCompatible`, `generateContract`) |
| | `@hyperreal/landscape-schema/zod` — Zod adapter (`defineEventsZod`, `generateContractZod`; optional peer: `zod`) |
| `@hyperreal/landscape-react` | `@hyperreal/landscape-react` — `LandscapeProvider`, hooks |
| | `@hyperreal/landscape-react/react-router` — `ReactRouterTracker` |
| | `@hyperreal/landscape-react/next-app` — `NextAppRouterTracker` |
| | `@hyperreal/landscape-react/next-pages` — `NextPagesRouterTracker` |
| `@hyperreal/landscape-server` | `@hyperreal/landscape-server` — Node/edge server-side client |
| `@hyperreal/landscape-plugins-web-vitals` | `@hyperreal/landscape-plugins-web-vitals` — CLS/LCP/INP/FCP/TTFB |
| `@hyperreal/landscape-plugins-error-tracking` | `@hyperreal/landscape-plugins-error-tracking` — unhandled error/rejection |
| `@hyperreal/landscape-plugins-manual-tracking` | `@hyperreal/landscape-plugins-manual-tracking` — optional `track()` for custom events |
| | `@hyperreal/landscape-plugins-manual-tracking/typed` — `createTypedTrack` |
| | `@hyperreal/landscape-plugins-manual-tracking/react` — `ManualTrackingProvider`, `useManualTrack` |

## Examples

```bash
pnpm install
pnpm build
pnpm dev
```

- Mock ingestion server: http://localhost:4000
- Vanilla playground: http://localhost:4001
- React playground: http://localhost:4002
- Next.js App Router: http://localhost:4003
- Next.js Pages Router: http://localhost:4004

Example Vite apps alias workspace packages to source for live iteration. Click actions in either playground, then open the dashboard view to see events from the mock server.

## Wire format

`HttpTransport` POSTs JSON as `{ events, context? }`:

- `events` — batch of events; static per-page metadata keys that are identical across the batch are stripped from each event's `properties`
- `context` — those shared keys (`$userAgent`, `$browser`, `$deviceCategory`, `$language`, `$timezone`, `$country`, `$countrySource`, viewport/screen dims), when any could be hoisted

Hosts should merge `context` into each event's `properties` on ingest (see `examples/server`). Custom `Transport` implementations are unaffected.

## Scripts

| Command | Description |
|---|---|
| `pnpm build` | Build all packages + examples |
| `pnpm test` | Run package tests |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm lint` | Lint all packages |
| `pnpm ci` | build → lint → typecheck → test → size-limit → architecture guard |
| `pnpm docs:api` | Regenerate markdown API reference under `docs/api` |
| `pnpm dev` | Run example server + all playground apps |
| `pnpm dev:packages` | Watch-build library packages |
