import { describe, expect, it } from "vitest";
import { defineEvents, generateContract, v } from "../src/index.js";

describe("generateContract", () => {
  it("emits JSON Schema per event with schemaVersion", () => {
    const registry = defineEvents(
      {
        button_clicked: v.object({
          id: v.string(),
          plan: v.optional(v.string()),
        }),
      },
      { schemaVersion: "2" },
    );

    const contract = generateContract(registry);
    expect(contract.schemaVersion).toBe("2");
    expect(contract.events.button_clicked).toMatchObject({
      type: "object",
      properties: {
        id: { type: "string" },
        plan: { type: "string" },
      },
      required: ["id"],
    });
  });
});
