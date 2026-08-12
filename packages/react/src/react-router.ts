import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { useLandscape } from "./index.js";

/**
 * Emits `$pageview` on React Router location changes (deduped by pathname+search).
 * Render inside a `LandscapeProvider` and a React Router tree.
 */
export function ReactRouterTracker(): null {
  const client = useLandscape();
  const location = useLocation();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const key = `${location.pathname}${location.search}`;
    if (lastPath.current === key) return;
    lastPath.current = key;
    client.page({ path: location.pathname, search: location.search });
  }, [client, location.pathname, location.search]);

  return null;
}
