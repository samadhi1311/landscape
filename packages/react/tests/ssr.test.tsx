// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { LandscapeClient, MemoryEventStore, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider, useTrack } from "../src/index.js";

function TrackButton() {
  const track = useTrack();
  return createElement("button", { onClick: () => track("x") }, "Track");
}

describe("SSR safety", () => {
  it("renders without window/document", () => {
    const client = new LandscapeClient({
      autoPageViews: false,
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    expect(() =>
      renderToStaticMarkup(
        createElement(LandscapeProvider, { client, children: createElement(TrackButton) }),
      ),
    ).not.toThrow();
    client.destroy();
  });
});
