import cors from "cors";
import express from "express";

interface StoredEvent {
  id: string;
  name: string;
  properties: Record<string, unknown>;
  timestamp: number;
  sessionId: string;
  visitorId: string;
  userId?: string;
  schemaVersion?: string;
}

const app = express();
const port = Number(process.env.PORT ?? 4000);
const events: StoredEvent[] = [];

// sendBeacon uses credentials mode "include", so ACAO cannot be "*".
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/events", (req, res) => {
  const batch = Array.isArray(req.body?.events) ? (req.body.events as StoredEvent[]) : [];
  const context =
    req.body?.context && typeof req.body.context === "object" && !Array.isArray(req.body.context)
      ? (req.body.context as Record<string, unknown>)
      : {};

  for (const event of batch) {
    const merged: StoredEvent = {
      ...event,
      properties: { ...context, ...(event.properties ?? {}) },
    };
    events.push(merged);
    console.log(`[ingest] ${merged.name}`, {
      id: merged.id,
      sessionId: merged.sessionId,
      visitorId: merged.visitorId,
      properties: merged.properties,
    });
  }
  res.status(202).json({ accepted: batch.length, total: events.length });
});

app.get("/events", (_req, res) => {
  res.json({ events, total: events.length });
});

app.delete("/events", (_req, res) => {
  events.length = 0;
  res.json({ cleared: true });
});

app.listen(port, () => {
  console.log(`Landscape example server listening on http://localhost:${port}`);
});
