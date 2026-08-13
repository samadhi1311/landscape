/**
 * Cross-runtime smoke test for @hyperreal/landscape-server.
 * Runs under node / bun / deno with no test-framework deps.
 *
 * Usage (from packages/server after build):
 *   node smoke/smoke.mjs
 *   bun smoke/smoke.mjs
 *   deno run --allow-read smoke/smoke.mjs
 */

import { createServerClient } from "../dist/index.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const sent = [];

const client = createServerClient({
  transport: {
    async send(batch) {
      sent.push(batch);
    },
  },
  batchSize: 100,
  flushIntervalMs: 60_000,
});

const event = client.track(
  "smoke_event",
  { ok: true },
  { visitorId: "v_smoke", sessionId: "s_smoke", userId: "u_smoke" },
);

assert(event, "track() should return an event");
assert(event.name === "smoke_event", `unexpected name: ${event.name}`);
assert(event.visitorId === "v_smoke", "visitorId mismatch");
assert(event.sessionId === "s_smoke", "sessionId mismatch");
assert(event.userId === "u_smoke", "userId mismatch");
assert(event.properties?.ok === true, "properties.ok missing");

await client.flush();
assert(sent.length === 1, `expected 1 send, got ${sent.length}`);
assert(sent[0].length === 1, `expected batch of 1, got ${sent[0].length}`);
assert(sent[0][0].name === "smoke_event", "sent event name mismatch");

await client.shutdown();

console.log("server smoke ok");
