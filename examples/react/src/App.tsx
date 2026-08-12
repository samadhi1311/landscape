import { useMemo } from "react";
import { Route, Routes } from "react-router";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { ReactRouterTracker } from "@hyperreal/landscape-react/react-router";
import { defineEvents, v } from "@hyperreal/landscape-schema";
import { Nav } from "./components/Nav";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { PricingPage } from "./pages/PricingPage";
import { DashboardPage } from "./pages/DashboardPage";

const events = defineEvents({
  button_clicked: v.object({
    id: v.string(),
    source: v.optional(v.string()),
  }),
  plan_selected: v.object({
    plan: v.picklist(["free", "pro", "enterprise"]),
  }),
});

export function App() {
  const config = useMemo(
    () => ({
      endpoint: "http://localhost:4000/events",
      validator: events.validator,
      batchSize: 3,
      flushIntervalMs: 3000,
      autoPageViews: false,
    }),
    [],
  );

  return (
    <LandscapeProvider config={config}>
      <ReactRouterTracker />
      <header className="title-bar">
        <span className="wordmark">LANDSCAPE</span>
        <Nav />
      </header>
      <main className="layout">
        <h1 className="page-title">React adapter example</h1>
        <p className="page-meta">@hyperreal/example-react</p>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </LandscapeProvider>
  );
}
