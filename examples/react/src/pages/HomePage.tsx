import { useIdentify, useLandscape, useTrack } from "@hyperreal/landscape-react";

export function HomePage() {
  const track = useTrack();
  const identify = useIdentify();
  const client = useLandscape();

  return (
    <section className="panel">
      <h2>Home</h2>
      <p>Route changes fire page views automatically via the React adapter.</p>
      <div className="row">
        <button
          type="button"
          onClick={() => track("button_clicked", { id: "home-cta", source: "react" })}
        >
          Track click
        </button>
        <button type="button" onClick={() => identify("user_react_1", { plan: "pro" })}>
          Identify
        </button>
        <button type="button" onClick={() => void client.flush()}>
          Flush
        </button>
      </div>
    </section>
  );
}
