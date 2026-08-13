import { useMemo } from "react";
import { Route, Routes } from "react-router";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { ReactRouterTracker } from "@hyperreal/landscape-react/react-router";
import { ManualTrackingProvider } from "@hyperreal/landscape-plugins-manual-tracking/react";
import { Nav } from "./components/Nav";
import { events, manual } from "./lib/tracking";
import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { PricingPage } from "./pages/PricingPage";
import { DashboardPage } from "./pages/DashboardPage";

export function App() {
  const config = useMemo(
    () => ({
      endpoint: "http://localhost:4000/events",
      validator: events.validator,
      batchSize: 3,
      flushIntervalMs: 3000,
      autoPageViews: false,
      plugins: [manual.plugin],
    }),
    [],
  );

  return (
    <LandscapeProvider config={config}>
      <ManualTrackingProvider tracking={manual}>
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
      </ManualTrackingProvider>
    </LandscapeProvider>
  );
}
