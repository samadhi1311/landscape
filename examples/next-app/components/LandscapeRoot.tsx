"use client";

import { Suspense } from "react";
import { LandscapeProvider } from "@hyperreal/landscape-react";
import { NextAppRouterTracker } from "@hyperreal/landscape-react/next-app";
import { landscapeConfig } from "@/lib/landscape";

export function LandscapeRoot({ children }: { children: React.ReactNode }) {
  return (
    <LandscapeProvider config={landscapeConfig}>
      <Suspense fallback={null}>
        <NextAppRouterTracker />
      </Suspense>
      {children}
    </LandscapeProvider>
  );
}
