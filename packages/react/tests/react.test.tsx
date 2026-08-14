import { describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { createElement } from "react";
import { LandscapeClient, MemoryEventStore, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider, usePageView, useTrack } from "../src/index.js";
import { ReactRouterTracker } from "../src/react-router.js";

function ManualPageButton() {
  const pageView = usePageView();
  return createElement("button", { onClick: () => pageView({ manual: true }) }, "Page");
}

describe("LandscapeProvider", () => {
  it("tracks route changes once per navigation", async () => {
    const page = vi.fn((_properties?: Record<string, unknown>) => {});
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    client.page = page;

    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: createElement(LandscapeProvider, {
            client,
            children: [
              createElement(ReactRouterTracker),
              createElement("div", null, "Home"),
            ],
          }),
        },
        {
          path: "/about",
          element: createElement(LandscapeProvider, {
            client,
            children: [
              createElement(ReactRouterTracker),
              createElement("div", null, "About"),
            ],
          }),
        },
      ],
      { initialEntries: ["/"] },
    );

    render(createElement(RouterProvider, { router }));

    await waitFor(() => expect(page).toHaveBeenCalledTimes(1));
    expect(page.mock.calls[0]?.[0]).toMatchObject({ path: "/" });

    await router.navigate("/about");
    await waitFor(() => expect(page).toHaveBeenCalledTimes(2));
    expect(page.mock.calls[1]?.[0]).toMatchObject({ path: "/about" });

    client.destroy();
  });

  it("exposes usePageView with opt-out", () => {
    const page = vi.fn((_properties?: Record<string, unknown>) => {});
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    client.page = page;

    function DisabledPage() {
      const pageView = usePageView({ enabled: false });
      return createElement("button", { onClick: () => pageView() }, "noop");
    }

    const { getByText, rerender } = render(
      createElement(LandscapeProvider, { client, children: createElement(DisabledPage) }),
    );
    getByText("noop").click();
    expect(page).not.toHaveBeenCalled();

    rerender(
      createElement(LandscapeProvider, { client, children: createElement(ManualPageButton) }),
    );
    getByText("Page").click();
    expect(page).toHaveBeenCalledWith({ manual: true });
    client.destroy();
  });

  it("exposes useTrack", () => {
    const track = vi.fn((_name: string, _properties?: Record<string, unknown>) => undefined);
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    client.track = track;

    function TrackButton() {
      const trackEvent = useTrack();
      return createElement(
        "button",
        { onClick: () => trackEvent("button_clicked", { id: "cta" }) },
        "Track",
      );
    }

    const { getByText } = render(
      createElement(LandscapeProvider, { client, children: createElement(TrackButton) }),
    );
    getByText("Track").click();
    expect(track).toHaveBeenCalledWith("button_clicked", { id: "cta" });
    client.destroy();
  });
});
