"use client";

import { useIdentify, useLandscape } from "@hyperreal/landscape-react";
import { useManualTrack } from "@hyperreal/landscape-plugins-manual-tracking/react";
import { useState } from "react";

export function HomePanel() {
  const track = useManualTrack();
  const identify = useIdentify();
  const client = useLandscape();
  const [consent, setConsent] = useState(() => client.getConsent().analytics);

  return (
    <section className="panel">
      <h2>Home</h2>
      <p>Route changes fire page views automatically via NextPagesRouterTracker.</p>
      <div className="row">
        <button
          type="button"
          onClick={() => track("button_clicked", { id: "home-cta", source: "next-pages" })}
        >
          Track click
        </button>
        <button type="button" onClick={() => identify("user_next_pages_1", { plan: "pro" })}>
          Identify
        </button>
        <button type="button" onClick={() => void client.flush()}>
          Flush
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !consent;
            client.setConsent({ analytics: next });
            setConsent(next);
          }}
        >
          Consent: {consent ? "on" : "off"}
        </button>
      </div>
    </section>
  );
}
