import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AUTOCAPTURE_COLLECTORS,
  isAutocaptureEnabled,
  startAutocapture,
} from "../src/autocapture/index.js";
import { Pipeline } from "../src/pipeline.js";
import { MemoryEventStore, MemoryStorage } from "../src/storage/memory.js";
import type { EventProperties, LandscapeEvent, Transport } from "../src/types.js";

describe("isAutocaptureEnabled", () => {
  it("exports a stable category allow-list", () => {
    expect(AUTOCAPTURE_COLLECTORS).toMatchInlineSnapshot(`
      [
        "clicks",
        "forms",
        "outboundLinks",
        "downloads",
        "scroll",
        "rageClicks",
        "pageViews",
      ]
    `);
  });

  it("treats undefined and true as all-on", () => {
    expect(isAutocaptureEnabled(undefined, "clicks")).toBe(true);
    expect(isAutocaptureEnabled(true, "forms")).toBe(true);
  });

  it("treats false as all-off", () => {
    expect(isAutocaptureEnabled(false, "clicks")).toBe(false);
    expect(isAutocaptureEnabled(false, "scroll")).toBe(false);
  });

  it("disables only explicit false keys in a partial map", () => {
    expect(isAutocaptureEnabled({ forms: false }, "forms")).toBe(false);
    expect(isAutocaptureEnabled({ forms: false }, "clicks")).toBe(true);
  });
});

describe("startAutocapture", () => {
  const emitted: Array<{ name: string; properties: EventProperties }> = [];
  const emit = (name: string, properties: EventProperties = {}): void => {
    emitted.push({ name, properties });
  };
  let stop = (): void => {};

  afterEach(() => {
    stop();
    emitted.length = 0;
    document.body.replaceChildren();
  });

  it("emits $click on a button click", () => {
    stop = startAutocapture(emit, true).stop;
    const btn = document.createElement("button");
    btn.id = "cta";
    btn.className = "primary";
    btn.dataset.track = "signup";
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 10, clientY: 20 }));

    const event = emitted.find((e) => e.name === "$click");
    expect(event?.properties).toMatchObject({
      tag: "button",
      id: "cta",
      classList: ["primary"],
      data: { track: "signup" },
      x: 10,
      y: 20,
    });
    expect(event?.properties.text).toBeUndefined();
  });

  it("includes innerText only when captureElementText is set", () => {
    stop = startAutocapture(emit, true, { captureElementText: true }).stop;
    const btn = document.createElement("button");
    btn.textContent = "Sign up";
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(emitted.find((e) => e.name === "$click")?.properties.text).toBe("Sign up");
  });

  it("emits $outbound_link for cross-origin anchors", () => {
    stop = startAutocapture(emit, true).stop;
    const a = document.createElement("a");
    a.href = "https://example.com/docs";
    document.body.appendChild(a);
    a.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 1, clientY: 1 }));
    expect(emitted.some((e) => e.name === "$outbound_link")).toBe(true);
    expect(emitted.find((e) => e.name === "$outbound_link")?.properties.host).toBe("example.com");
  });

  it("emits $file_download for known extensions", () => {
    stop = startAutocapture(emit, true).stop;
    const a = document.createElement("a");
    a.href = "/files/report.pdf";
    document.body.appendChild(a);
    a.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 1, clientY: 1 }));
    const event = emitted.find((e) => e.name === "$file_download");
    expect(event?.properties).toMatchObject({ filename: "report.pdf", extension: "pdf" });
  });

  it("emits $form_submit with field names, not values", () => {
    stop = startAutocapture(emit, true).stop;
    const form = document.createElement("form");
    form.id = "signup";
    form.setAttribute("name", "signup");
    form.setAttribute("action", "/signup");
    const email = document.createElement("input");
    email.name = "email";
    email.value = "secret@example.com";
    form.appendChild(email);
    document.body.appendChild(form);
    form.dispatchEvent(new Event("submit", { bubbles: true }));

    const event = emitted.find((e) => e.name === "$form_submit");
    expect(event?.properties).toMatchObject({
      formId: "signup",
      formName: "signup",
      action: "/signup",
      fieldNames: ["email"],
    });
    expect(JSON.stringify(event?.properties)).not.toContain("secret@example.com");
  });

  it("emits $scroll_depth once per threshold", async () => {
    stop = startAutocapture(emit, true).stop;
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 4000,
    });
    Object.defineProperty(window, "innerHeight", { configurable: true, value: 800 });
    Object.defineProperty(window, "scrollY", { configurable: true, value: 1600 });
    window.dispatchEvent(new Event("scroll"));
    await vi.waitFor(() => {
      expect(emitted.some((e) => e.name === "$scroll_depth")).toBe(true);
    });
    const percents = emitted
      .filter((e) => e.name === "$scroll_depth")
      .map((e) => e.properties.percent);
    expect(percents).toContain(25);
    expect(percents).toContain(50);
  });

  it("emits $rage_click after three close clicks", () => {
    stop = startAutocapture(emit, true).stop;
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    const click = () =>
      btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 40, clientY: 40 }));
    click();
    click();
    click();
    expect(emitted.filter((e) => e.name === "$rage_click")).toHaveLength(1);
  });

  it("respects per-category disable", () => {
    stop = startAutocapture(emit, { forms: false }).stop;
    const form = document.createElement("form");
    document.body.appendChild(form);
    form.dispatchEvent(new Event("submit", { bubbles: true }));
    expect(emitted.some((e) => e.name === "$form_submit")).toBe(false);

    const btn = document.createElement("button");
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(emitted.some((e) => e.name === "$click")).toBe(true);
  });

  it("uses custom downloadExtensions", () => {
    stop = startAutocapture(emit, true, { downloadExtensions: ["wasm"] }).stop;
    const wasm = document.createElement("a");
    wasm.href = "/app.wasm";
    document.body.appendChild(wasm);
    wasm.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 1, clientY: 1 }));
    expect(emitted.find((e) => e.name === "$file_download")?.properties.extension).toBe("wasm");

    emitted.length = 0;
    const pdf = document.createElement("a");
    pdf.href = "/files/report.pdf";
    document.body.appendChild(pdf);
    pdf.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 1, clientY: 1 }));
    expect(emitted.some((e) => e.name === "$file_download")).toBe(false);
  });

  it("redacts href pathname via redactPath", () => {
    stop = startAutocapture(emit, true, {
      redactPath: (path) => path.replace(/\/\d+(?=\/|$)/g, "/:id"),
    }).stop;
    const a = document.createElement("a");
    a.setAttribute("href", "/users/123/profile");
    document.body.appendChild(a);
    a.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 1, clientY: 1 }));
    expect(String(emitted.find((e) => e.name === "$click")?.properties.href)).toContain(
      "/users/:id/profile",
    );
  });

  it("logs autocapture events when debug is true", () => {
    const log = vi.spyOn(console, "debug").mockImplementation(() => {});
    stop = startAutocapture(emit, true, { debug: true }).stop;
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(log).toHaveBeenCalledWith("[landscape]", "$click", expect.any(Object));
    log.mockRestore();
  });
});

describe("Pipeline autocapture", () => {
  it("does not queue autocapture events when consent is denied", async () => {
    const sent: LandscapeEvent[][] = [];
    const store = new MemoryEventStore();
    const transport: Transport = {
      async send(batch) {
        sent.push(batch);
      },
    };
    const pipeline = new Pipeline({
      transport,
      storage: new MemoryStorage(),
      eventStore: store,
      batchSize: 1,
      flushIntervalMs: 60_000,
      collectMetadata: false,
      defaultConsent: false,
    });
    await pipeline.start();
    const btn = document.createElement("button");
    document.body.appendChild(btn);
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    await pipeline.flush();
    expect(sent).toHaveLength(0);
    expect(await store.count()).toBe(0);
    pipeline.stop();
    btn.remove();
  });
});
