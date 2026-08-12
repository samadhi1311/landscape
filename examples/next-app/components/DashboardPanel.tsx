"use client";

import { useEffect, useState } from "react";

interface EventsResponse {
  total: number;
  events: unknown[];
}

export function DashboardPanel() {
  const [data, setData] = useState<EventsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("http://localhost:4000/events");
        const json = (await res.json()) as EventsResponse;
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(String(err));
      }
    }

    void load();
    const id = setInterval(() => void load(), 2000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  return (
    <section className="panel panel-fill">
      <h2>In-app dashboard</h2>
      <p>Reads from the host-owned mock ingestion API.</p>
      {error ? <pre className="json-output json-output--compact">{error}</pre> : null}
      <pre className="json-output">{data ? JSON.stringify(data, null, 2) : "Loading…"}</pre>
    </section>
  );
}
