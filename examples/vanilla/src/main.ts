import "../../shared/landscape-ui.css";
import { init } from "@hyperreal/landscape-core";
import { createTypedTrack } from "@hyperreal/landscape-plugins-manual-tracking/typed";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";
import { defineEvents, v } from "@hyperreal/landscape-schema";

const ENDPOINT = "http://localhost:4000/events";
const LIST_URL = "http://localhost:4000/events";

const events = defineEvents({
  button_clicked: v.object({
    id: v.string(),
    source: v.optional(v.string()),
  }),
});

const manual = manualTrackingPlugin();
const track = createTypedTrack(manual, events);
const analytics = init({
  endpoint: ENDPOINT,
  validator: events.validator,
  batchSize: 3,
  flushIntervalMs: 3000,
  autoPageViews: true,
  debug: true,
  plugins: [manual.plugin],
  onError: (error, source) => {
    setStatus(`Error in ${source}: ${String(error)}`);
  },
});

const statusEl = document.querySelector<HTMLParagraphElement>("#status");
const consentStatusEl = document.querySelector<HTMLParagraphElement>("#consent-status");
const dashboardEl = document.querySelector<HTMLPreElement>("#dashboard");

function setStatus(message: string): void {
  if (statusEl) statusEl.textContent = message;
}

function refreshConsentStatus(): void {
  if (!consentStatusEl) return;
  const granted = analytics.getConsent().analytics;
  consentStatusEl.textContent = `Consent: ${granted ? "granted" : "denied"}`;
}

document.querySelector("#track")?.addEventListener("click", () => {
  track("button_clicked", { id: "cta", source: "vanilla" });
  setStatus("Tracked button_clicked");
});

document.querySelector("#identify")?.addEventListener("click", () => {
  analytics.identify("user_demo_1", { plan: "pro" });
  setStatus("Identified user_demo_1");
});

document.querySelector("#page")?.addEventListener("click", () => {
  analytics.page({ manual: true });
  setStatus("Manual page view sent");
});

document.querySelector("#flush")?.addEventListener("click", async () => {
  await analytics.flush();
  setStatus("Flushed queue");
  await refreshDashboard();
});

document.querySelector("#consent")?.addEventListener("click", () => {
  const next = !analytics.getConsent().analytics;
  analytics.setConsent({ analytics: next });
  refreshConsentStatus();
  setStatus(`Consent ${next ? "granted" : "denied"}`);
});

document.querySelector("#refresh")?.addEventListener("click", () => {
  void refreshDashboard();
});

async function refreshDashboard(): Promise<void> {
  if (!dashboardEl) return;
  try {
    const res = await fetch(LIST_URL);
    const data = (await res.json()) as { events: unknown[]; total: number };
    dashboardEl.textContent = JSON.stringify(data, null, 2);
  } catch (error) {
    dashboardEl.textContent = `Failed to load events. Is the example server running?\n${String(error)}`;
  }
}

refreshConsentStatus();
void refreshDashboard();
setInterval(() => {
  void refreshDashboard();
}, 2000);
