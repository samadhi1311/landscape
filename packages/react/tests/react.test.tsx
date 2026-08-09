import { describe, expect, it, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { createElement } from "react";
import { LandscapeClient, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider, useTrack } from "../src/index.js";

function TrackButton() {
  const track = useTrack();
  return createElement(
    "button",
    { onClick: () => track("button_clicked", { id: "x" }) },
    "Track",
  );
}

describe("LandscapeProvider", () => {
  it("tracks route changes once per navigation", async () => {
    const page = vi.fn((_properties?: Record<string, unknown>) => {});
    const client = new LandscapeClient({
      autoPageViews: false,
      storage: new MemoryStorage(),
      transport: { async send() {} },
    });
    client.page = page;

    const router = createMemoryRouter(
      [
        {
          path: "/",
          element: createElement(LandscapeProvider, {
            client,
            trackRoutes: true,
            children: createElement(TrackButton),
          }),
        },
        {
          path: "/about",
          element: createElement(LandscapeProvider, {
            client,
            trackRoutes: true,
            children: createElement("div", null, "About"),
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
});
