"use client";

import { useManualTrack } from "@hyperreal/landscape-plugins-manual-tracking/react";

export function PricingPanel() {
  const track = useManualTrack();

  return (
    <section className="panel">
      <h2>Pricing</h2>
      <div className="row">
        <button type="button" onClick={() => track("plan_selected", { plan: "free" })}>
          Free
        </button>
        <button type="button" onClick={() => track("plan_selected", { plan: "pro" })}>
          Pro
        </button>
        <button type="button" onClick={() => track("plan_selected", { plan: "enterprise" })}>
          Enterprise
        </button>
      </div>
    </section>
  );
}
