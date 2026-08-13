import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { LandscapeClient, MemoryEventStore, MemoryStorage } from "@hyperreal/landscape-core";
import { LandscapeProvider } from "../src/index.js";

const pathnameState = vi.hoisted(() => ({ value: "/" }));
const searchParamsState = vi.hoisted(() => ({
  value: new URLSearchParams(""),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameState.value,
  useSearchParams: () => searchParamsState.value,
}));

describe("NextAppRouterTracker", () => {
  beforeEach(() => {
    pathnameState.value = "/";
    searchParamsState.value = new URLSearchParams("");
  });

  it("tracks pathname changes once per navigation", async () => {
    const { NextAppRouterTracker } = await import("../src/next-app.js");
    const page = vi.fn((_properties?: Record<string, unknown>) => {});
    const client = new LandscapeClient({
      autocapture: { pageViews: false },
      storage: new MemoryStorage(),
      eventStore: new MemoryEventStore(),
      transport: { async send() {} },
    });
    client.page = page;

    const { rerender } = render(
      createElement(LandscapeProvider, {
        client,
        children: createElement(NextAppRouterTracker),
      }),
    );

    await waitFor(() => expect(page).toHaveBeenCalledTimes(1));
    expect(page.mock.calls[0]?.[0]).toMatchObject({ path: "/" });

    pathnameState.value = "/about";
    searchParamsState.value = new URLSearchParams("tab=1");
    rerender(
      createElement(LandscapeProvider, {
        client,
        children: createElement(NextAppRouterTracker),
      }),
    );

    await waitFor(() => expect(page).toHaveBeenCalledTimes(2));
    expect(page.mock.calls[1]?.[0]).toMatchObject({ path: "/about", search: "tab=1" });
    client.destroy();
  });
});
