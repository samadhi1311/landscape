"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useLandscape } from "./index.js";

/**
 * Emits `$pageview` on Next.js App Router pathname/search changes (deduped).
 * Client component — render inside a `LandscapeProvider`.
 */
export function NextAppRouterTracker(): null {
  const client = useLandscape();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const search = searchParams.toString();
    const key = `${pathname}${search ? `?${search}` : ""}`;
    if (lastPath.current === key) return;
    lastPath.current = key;
    client.page({ path: pathname, search });
  }, [client, pathname, searchParams]);

  return null;
}
