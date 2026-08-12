import { useMemo } from "react";
import { Link, Route, Routes } from "react-router";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { ReactRouterTracker } from "@hyperreal/landscape-react/react-router";
import { defineEvents, v } from "@hyperreal/landscape-schema";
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
      <div className="layout">
        <p className="eyebrow">@hyperreal/example-react</p>
        <h1>Landscape React adapter</h1>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/dashboard">Dashboard</Link>
        </nav>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </div>
    </LandscapeProvider>
  );
}

