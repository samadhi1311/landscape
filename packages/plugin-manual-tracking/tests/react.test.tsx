import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { render } from "@testing-library/react";
import { manualTrackingPlugin } from "../src/index.js";
import { ManualTrackingProvider, useManualTrack } from "../src/react.js";

function Probe({ onTrack }: { onTrack: (track: ReturnType<typeof useManualTrack>) => void }) {
  onTrack(useManualTrack());
  return createElement("span", null, "ok");
}

describe("useManualTrack", () => {
  it("returns track from ManualTrackingProvider", () => {
    const manual = manualTrackingPlugin();
    let captured: ReturnType<typeof useManualTrack> | undefined;
    render(
      createElement(ManualTrackingProvider, {
        tracking: manual,
        children: createElement(Probe, {
          onTrack: (t) => {
            captured = t;
          },
        }),
      }),
    );
    expect(captured).toBe(manual.track);
  });

  it("throws outside ManualTrackingProvider", () => {
    expect(() =>
      render(createElement(Probe, { onTrack: () => {} })),
    ).toThrow("useManualTrack must be used within ManualTrackingProvider");
  });
});
