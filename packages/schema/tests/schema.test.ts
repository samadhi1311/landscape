import { describe, expect, it } from "vitest";
import { defineEvents, v } from "../src/index.js";

describe("defineEvents", () => {
  it("validates known events", () => {
    const registry = defineEvents({
      button_clicked: v.object({ id: v.string() }),
    });

    const ok = registry.validator.parse({
      name: "button_clicked",
      properties: { id: "cta" },
    });
    expect(ok.success).toBe(true);
    expect(ok.data?.schemaVersion).toBe("1");

    const bad = registry.validator.parse({
      name: "button_clicked",
      properties: { id: 1 },
    });
    expect(bad.success).toBe(false);
  });
});
