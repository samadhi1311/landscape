import { describe, expect, it } from "vitest";
import { defineEventZod, defineEventsZod, generateContractZod, z } from "../src/zod.js";

describe("defineEventsZod", () => {
  it("validates known events", () => {
    const registry = defineEventsZod({
      button_clicked: z.object({ id: z.string() }),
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

describe("defineEventZod", () => {
  it("registers a single event", () => {
    const registry = defineEventZod("signup_completed", z.object({ plan: z.string() }));

    const ok = registry.validator.parse({
      name: "signup_completed",
      properties: { plan: "pro" },
    });
    expect(ok.success).toBe(true);
    expect(ok.data?.schemaVersion).toBe("1");
  });
});

describe("generateContractZod", () => {
  it("emits JSON Schema per event with schemaVersion", () => {
    const registry = defineEventsZod(
      {
        button_clicked: z.object({
          id: z.string(),
          plan: z.string().optional(),
        }),
      },
      { schemaVersion: "2" },
    );

    const contract = generateContractZod(registry);
    expect(contract.schemaVersion).toBe("2");
    expect(contract.events.button_clicked).toMatchObject({
      type: "object",
      properties: {
        id: { type: "string" },
        plan: { type: "string" },
      },
    });
    expect(contract.events.button_clicked?.required).toEqual(["id"]);
  });
});
