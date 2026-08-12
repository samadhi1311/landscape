import { defineEvents, v } from "@hyperreal/landscape-schema";

export const events = defineEvents({
  button_clicked: v.object({
    id: v.string(),
    source: v.optional(v.string()),
  }),
  plan_selected: v.object({
    plan: v.picklist(["free", "pro", "enterprise"]),
  }),
});

export const landscapeConfig = {
  endpoint: "http://localhost:4000/events",
  validator: events.validator,
  batchSize: 3,
  flushIntervalMs: 3000,
  autoPageViews: false,
} as const;
