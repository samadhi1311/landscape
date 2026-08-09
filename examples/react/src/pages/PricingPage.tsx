import { useTrack } from "@hyperreal/landscape-react";

export function PricingPage() {
  const track = useTrack();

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
        <button
          type="button"
          onClick={() => track("plan_selected", { plan: "enterprise" })}
        >
          Enterprise
        </button>
      </div>
    </section>
  );
}
