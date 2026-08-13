import type { AppProps } from "next/app";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextPagesRouterTracker } from "@hyperreal/landscape-react/next-pages";
import { ManualTrackingProvider } from "@hyperreal/landscape-plugins-manual-tracking/react";
import { Nav } from "@/components/Nav";
import { landscapeConfig, manual } from "@/lib/landscape";
import "@/styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <LandscapeProvider config={landscapeConfig}>
      <ManualTrackingProvider tracking={manual}>
      <NextPagesRouterTracker />
      <header className="title-bar">
        <span className="wordmark">LANDSCAPE</span>
        <Nav />
      </header>
      <main className="layout">
        <h1 className="page-title">Pages Router example</h1>
        <p className="page-meta">@hyperreal/example-next-pages</p>
        <Component {...pageProps} />
      </main>
      </ManualTrackingProvider>
    </LandscapeProvider>
  );
}
