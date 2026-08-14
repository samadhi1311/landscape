import { createContext, createElement, useContext, type ReactNode } from "react";
import type { EventProperties, LandscapeEvent } from "@hyperreal/landscape-core";
import type { ManualTracking } from "./index.js";

const ManualTrackingContext = createContext<ManualTracking | null>(null);

export interface ManualTrackingProviderProps {
  tracking: ManualTracking;
  children: ReactNode;
}

export function ManualTrackingProvider({
  tracking,
  children,
}: ManualTrackingProviderProps) {
  return createElement(ManualTrackingContext.Provider, { value: tracking }, children);
}

/**
 * Bound `track` from {@link ManualTrackingProvider}.
 * @throws If used outside a provider.
 */
export function useManualTrack(): (
  name: string,
  properties?: EventProperties,
) => LandscapeEvent | undefined {
  const tracking = useContext(ManualTrackingContext);
  if (!tracking) {
    throw new Error("useManualTrack must be used within ManualTrackingProvider");
  }
  return tracking.track;
}
