import { describe, expect, it, vi } from "vitest";
import {
  init,
  LandscapeClient,
  MemoryEventStore,
  MemoryStorage,
  type LandscapeEvent,
} from "@hyperreal/landscape-core";
import { defineEvents, v } from "@hyperreal/landscape-schema";
import { manualTrackingPlugin } from "../src/index.js";
import { createTypedTrack } from "../src/typed.js";

describe("manualTrackingPlugin", () => {
  it("no-ops with a warning before onInit", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const manual = manualTrackingPlugin();
    expect(manual.track("before_init")).toBeUndefined();
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("round-trips track() into transport after init", async () => {
    const sent: LandscapeEvent[][] = [];
    const manual = manualTrackingPlugin();
    const client = new LandscapeClient({
      collectMetadata: false,
      autocapture: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      plugins: [manual.plugin],
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    const event = manual.track("checkout_completed", { plan: "pro" });
    expect(event?.name).toBe("checkout_completed");
    await client.flush();
    expect(sent.flat().some((e) => e.name === "checkout_completed")).toBe(true);
    client.destroy();
  });

  it("createTypedTrack forwards to manual.track", async () => {
    const events = defineEvents({
      signed_up: v.object({ plan: v.string() }),
    });
    const sent: LandscapeEvent[][] = [];
    const manual = manualTrackingPlugin();
    const track = createTypedTrack(manual, events);
    const client = new LandscapeClient({
      collectMetadata: false,
      autocapture: false,
      validator: events.validator,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      plugins: [manual.plugin],
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    track("signed_up", { plan: "pro" });
    await client.flush();
    expect(sent.flat().some((e) => e.name === "signed_up")).toBe(true);
    client.destroy();
  });

  it("binds track after late registerPlugin", async () => {
    const sent: LandscapeEvent[][] = [];
    const manual = manualTrackingPlugin();
    const client = new LandscapeClient({
      collectMetadata: false,
      autocapture: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    client.registerPlugin(manual.plugin);
    const event = manual.track("late_event", { ok: true });
    expect(event?.name).toBe("late_event");
    await client.flush();
    expect(sent.flat().some((e) => e.name === "late_event")).toBe(true);
    client.destroy();
  });

  it("falls back to singleton track() without registering the plugin", async () => {
    const sent: LandscapeEvent[][] = [];
    const manual = manualTrackingPlugin();
    const client = init({
      collectMetadata: false,
      autocapture: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      batchSize: 1,
      flushIntervalMs: 60_000,
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
    });
    await client.whenReady();
    const event = manual.track("from_shim", { ok: true });
    expect(event?.name).toBe("from_shim");
    await client.flush();
    expect(sent.flat().some((e) => e.name === "from_shim")).toBe(true);
    client.destroy();
  });
});
