import { describe, expect, it } from "vitest";
import { assertBackwardCompatible, v } from "../src/index.js";

const v1 = {
  button_clicked: v.object({ id: v.string() }),
};

describe("assertBackwardCompatible", () => {
  it("passes when an optional field is added", () => {
    const v2 = {
      button_clicked: v.object({
        id: v.string(),
        source: v.optional(v.string()),
      }),
    };
    expect(() => assertBackwardCompatible(v1, v2)).not.toThrow();
  });

  it("passes when a nullish field is added", () => {
    const v2 = {
      button_clicked: v.object({
        id: v.string(),
        label: v.nullish(v.string()),
      }),
    };
    expect(() => assertBackwardCompatible(v1, v2)).not.toThrow();
  });

  it("throws when a required field is added", () => {
    const v2 = {
      button_clicked: v.object({
        id: v.string(),
        source: v.string(),
      }),
    };
    expect(() => assertBackwardCompatible(v1, v2)).toThrow(
      'event "button_clicked" added required field "source"',
    );
  });

  it("throws when an event is removed", () => {
    expect(() => assertBackwardCompatible(v1, {})).toThrow(
      'event "button_clicked" removed',
    );
  });
});
