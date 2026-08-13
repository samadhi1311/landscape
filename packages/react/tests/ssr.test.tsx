// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { LandscapeClient, MemoryEventStore, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider, useIdentify } from "../src/index.js";

function IdentifyButton() {
  const identify = useIdentify();
  return createElement("button", { onClick: () => identify("u1") }, "Id");
}

describe("SSR safety", () => {
  it("renders without window/document", () => {
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    expect(() =>
      renderToStaticMarkup(
        createElement(LandscapeProvider, { client, children: createElement(IdentifyButton) }),
      ),
    ).not.toThrow();
    client.destroy();
  });
});
