"use client";

import { Suspense } from "react";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextAppRouterTracker } from "@hyperreal/landscape-react/next-app";
import { ManualTrackingProvider } from "@hyperreal/landscape-plugins-manual-tracking/react";
import { landscapeConfig, manual } from "@/lib/landscape";

export function LandscapeRoot({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={landscapeConfig}>
      <ManualTrackingProvider tracking={manual}>
        <Suspense fallback={null}>
          <NextAppRouterTracker />
        </Suspense>
        {children}
      </ManualTrackingProvider>
    </LandscapeProvider>
  );
}
