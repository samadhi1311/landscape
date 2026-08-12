import { useEffect } from "react";
import { useRouter } from "next/router";
import { useLandscape } from "./index.js";

export function NextPagesRouterTracker(): null {
  const client = useLandscape();
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = (url: string) => client.page({ path: url });
    router.events.on("routeChangeComplete", handleRouteChange);
    return () => router.events.off("routeChangeComplete", handleRouteChange);
  }, [client, router.events]);

  return null;
}
