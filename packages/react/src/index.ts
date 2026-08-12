import {
  createContext,
  createElement,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  init,
  type EventProperties,
  type LandscapeClient,
  type LandscapeConfig,
  type LandscapeEvent,
} from "@hyperreal/landscape-core";

const LandscapeContext = createContext<LandscapeClient | null>(null);

export interface LandscapeProviderProps {
  config?: LandscapeConfig;
  client?: LandscapeClient;
  children: ReactNode;
}

export function LandscapeProvider({
  config,
  client: externalClient,
  children,
}: LandscapeProviderProps) {
  const client = useMemo(() => {
    if (externalClient) return externalClient;
    return init({ autoPageViews: false, ...config });
  }, [externalClient, config]);

  useEffect(() => {
    return () => {
      if (!externalClient) client.destroy();
    };
  }, [client, externalClient]);

  return createElement(LandscapeContext.Provider, { value: client }, children);
}

export function useLandscape(): LandscapeClient {
  const client = useContext(LandscapeContext);
  if (!client) {
    throw new Error("useLandscape must be used within LandscapeProvider");
  }
  return client;
}

export function useTrack(): (
  name: string,
  properties?: EventProperties,
) => LandscapeEvent | undefined {
  const client = useLandscape();
  return (name, properties) => client.track(name, properties);
}

export function useIdentify(): (userId: string, traits?: EventProperties) => void {
  const client = useLandscape();
  return (userId, traits) => client.identify(userId, traits);
}

/** Manual page-view helper. Pass `{ enabled: false }` to no-op. */
export function usePageView(options: { enabled?: boolean } = {}): (
  properties?: EventProperties,
) => void {
  const client = useLandscape();
  const enabled = options.enabled !== false;
  return (properties) => {
    if (!enabled) return;
    client.page(properties);
  };
}
