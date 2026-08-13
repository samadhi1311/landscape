import { createTypedTrack } from "@hyperreal/landscape-plugins-manual-tracking/typed";
import { manualTrackingPlugin } from "@hyperreal/landscape-plugins-manual-tracking";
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

export const manual = manualTrackingPlugin();
export const track = createTypedTrack(manual, events);
