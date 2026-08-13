import { useIdentify, useLandscape } from "@hyperreal/landscape-react";
import { useState } from "react";
import { track } from "../lib/tracking";

export function HomePage() {
  const identify = useIdentify();
  const client = useLandscape();
  const [consent, setConsent] = useState(() => client.getConsent().analytics);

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
