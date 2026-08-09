export type SafeFn<TArgs extends unknown[], TReturn> = (...args: TArgs) => TReturn;

export function isolate<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => TReturn,
  onError?: (error: unknown, source: string) => void,
  source = "unknown",
  fallback?: TReturn,
): SafeFn<TArgs, TReturn | undefined> {
  return (...args: TArgs) => {
    try {
      return fn(...args);
    } catch (error) {
      onError?.(error, source);
      return fallback;
    }
  };
}

export async function isolateAsync<T>(
  fn: () => Promise<T>,
  onError?: (error: unknown, source: string) => void,
  source = "unknown",
): Promise<T | undefined> {
  try {
    return await fn();
  } catch (error) {
    onError?.(error, source);
    return undefined;
  }
}
