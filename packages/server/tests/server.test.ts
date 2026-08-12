import { describe, expect, it, vi } from "vitest";
import type { LandscapeEvent, Transport } from "@hyperreal/landscape-core";
import { createServerClient } from "../src/index.js";

describe("LandscapeServerClient", () => {
  it("tracks events into the batch buffer", async () => {
    const sent: LandscapeEvent[][] = [];
    const transport: Transport = {
      async send(batch) {
        sent.push(batch);
      },
    };
    const client = createServerClient({
      transport,
      batchSize: 10,
      flushIntervalMs: 60_000,
    });

    const event = client.track("checkout_completed", { amount: 42 }, { userId: "u1" });
    expect(event?.name).toBe("checkout_completed");
    expect(event?.userId).toBe("u1");
    expect(event?.properties).toEqual({ amount: 42 });
    expect(sent).toHaveLength(0);

    await client.flush();
    expect(sent).toHaveLength(1);
    expect(sent[0]?.[0]?.name).toBe("checkout_completed");
    await client.shutdown();
  });

  it("flushes when batch size is reached", async () => {
    const sent: LandscapeEvent[][] = [];
    const transport: Transport = {
      async send(batch) {
        sent.push(batch);
      },
    };
    const client = createServerClient({
      transport,
      batchSize: 2,
      flushIntervalMs: 60_000,
    });

    client.track("a");
    client.track("b");
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toHaveLength(2);
    await client.shutdown();
  });

  it("rejects invalid events via validator", async () => {
    const sent: LandscapeEvent[][] = [];
    const onError = vi.fn();
    const client = createServerClient({
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
      batchSize: 1,
      onError,
      validator: {
        parse() {
          return { success: false, error: new Error("bad") };
        },
      },
    });

    expect(client.track("x")).toBeUndefined();
    await client.flush();
    expect(sent).toHaveLength(0);
    expect(onError).toHaveBeenCalled();
    await client.shutdown();
  });

  it("merges defaultProperties", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = createServerClient({
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
      batchSize: 1,
      flushIntervalMs: 60_000,
      defaultProperties: { env: "test" },
    });
    client.track("ping", { n: 1 });
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]?.[0]?.properties).toEqual({ env: "test", n: 1 });
    await client.shutdown();
  });

  it("requeues on flush failure", async () => {
    let fail = true;
    const sent: LandscapeEvent[][] = [];
    const client = createServerClient({
      transport: {
        async send(batch) {
          if (fail) throw new Error("network");
          sent.push(batch);
        },
      },
      batchSize: 10,
      flushIntervalMs: 60_000,
    });
    client.track("retry_me");
    await expect(client.flush()).rejects.toThrow("network");
    fail = false;
    await client.flush();
    expect(sent).toHaveLength(1);
    await client.shutdown();
  });

  it("resolves $country from request headers", async () => {
    const sent: LandscapeEvent[][] = [];
    const client = createServerClient({
      transport: {
        async send(batch) {
          sent.push(batch);
        },
      },
      batchSize: 1,
      flushIntervalMs: 60_000,
    });

    const event = client.track(
      "page_view",
      {},
      { headers: { "cf-ipcountry": "LK" } },
    );
    expect(event?.properties.$country).toBe("LK");
    expect(event?.properties.$countrySource).toBe("cdn");
    await client.shutdown();
  });

  it("respects custom countryHeaders config", () => {
    const client = createServerClient({
      countryHeaders: ["X-Geo-Country"],
    });
    const event = client.track("x", {}, { headers: { "X-Geo-Country": "JP" } });
    expect(event?.properties.$country).toBe("JP");
    void client.shutdown();
  });

  it("omits $country when no signal is available", () => {
    const client = createServerClient();
    const event = client.track("x");
    expect(event?.properties.$country).toBeUndefined();
    expect(event?.properties.$countrySource).toBeUndefined();
    void client.shutdown();
  });
});
