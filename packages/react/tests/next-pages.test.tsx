import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { LandscapeClient, MemoryEventStore, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider } from "../src/index.js";

const routeHandlers = vi.hoisted(() => ({
  on: vi.fn(),
  off: vi.fn(),
}));

vi.mock("next/router", () => ({
  useRouter: () => ({
    events: routeHandlers,
  }),
}));

describe("NextPagesRouterTracker", () => {
  beforeEach(() => {
    routeHandlers.on.mockClear();
    routeHandlers.off.mockClear();
  });

  it("subscribes to routeChangeComplete", async () => {
    const { NextPagesRouterTracker } = await import("../src/next-pages.js");
    const page = vi.fn((_properties?: Record<string, unknown>) => {});
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    client.page = page;

    const { unmount } = render(
      createElement(LandscapeProvider, {
        client,
        children: createElement(NextPagesRouterTracker),
      }),
    );

    await waitFor(() => expect(routeHandlers.on).toHaveBeenCalled());
    const handler = routeHandlers.on.mock.calls[0]?.[1] as (url: string) => void;
    handler("/dashboard");
    expect(page).toHaveBeenCalledWith({ path: "/dashboard" });

    unmount();
    expect(routeHandlers.off).toHaveBeenCalled();
    client.destroy();
  });
});
