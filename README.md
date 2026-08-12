# Landscape

Embedded, framework-agnostic analytics library by hyperreal.

## Packages

- `@hyperreal/landscape-core` — runtime pipeline
- `@hyperreal/landscape-schema` — Valibot event contracts
- `@hyperreal/landscape-react` — React adapter + route tracking
- `@hyperreal/landscape-server` — Node/edge server-side client
- `@hyperreal/landscape-plugins-web-vitals` — CLS/LCP/INP/FCP/TTFB plugin
- `@hyperreal/landscape-plugins-error-tracking` — unhandled error/rejection plugin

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

## Scripts

| Command | Description |
|---|---|
| `pnpm build` | Build all packages + examples |
| `pnpm test` | Run package tests |
| `pnpm typecheck` | Typecheck all packages |
| `pnpm lint` | Lint all packages |
| `pnpm dev` | Run example server + vanilla + react apps |
| `pnpm dev:packages` | Watch-build library packages |
