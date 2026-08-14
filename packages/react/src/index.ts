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
} from "@hyperreal/landscape-core";

const LandscapeContext = createContext<LandscapeClient | null>(null);

/** Props for {@link LandscapeProvider}. */
export interface LandscapeProviderProps {
  /** Config used when no `client` is supplied. `autocapture.pageViews` defaults to `false` here. */
  config?: LandscapeConfig;
  /** Optional pre-built client; provider will not destroy it on unmount. */
  client?: LandscapeClient;
  children: ReactNode;
}

/**
 * Provides a {@link LandscapeClient} to descendant hooks.
 * Creates a client via {@link init} when `client` is omitted.
 */
export function LandscapeProvider({
  config,
  client: externalClient,
  children,
}: LandscapeProviderProps) {
  const client = useMemo(() => {
    if (externalClient) return externalClient;
    const { autocapture, ...rest } = config ?? {};
    return init({ autocapture: autocapture ?? { pageViews: false }, ...rest });
  }, [externalClient, config]);

  useEffect(() => {
    return () => {
      if (!externalClient) client.destroy();
    };
  }, [client, externalClient]);

  return createElement(LandscapeContext.Provider, { value: client }, children);
}

/**
 * Returns the {@link LandscapeClient} from the nearest {@link LandscapeProvider}.
 * @throws If used outside a provider.
 */
export function useLandscape(): LandscapeClient {
  const client = useContext(LandscapeContext);
  if (!client) {
    throw new Error("useLandscape must be used within LandscapeProvider");
  }
  return client;
}

/**
 * Returns a stable `identify` callback bound to the provider client.
 */
export function useIdentify(): (userId: string, traits?: EventProperties) => void {
  const client = useLandscape();
  return (userId, traits) => client.identify(userId, traits);
}

/**
 * Returns a `track` callback bound to the provider client.
 */
export function useTrack(): (
  name: string,
  properties?: EventProperties,
) => ReturnType<LandscapeClient["track"]> {
  const client = useLandscape();
  return (name, properties) => client.track(name, properties);
}

/**
 * Manual page-view helper. Pass `{ enabled: false }` to no-op.
 * @param options.enabled When `false`, the returned function does nothing. Default: `true`.
 */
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
