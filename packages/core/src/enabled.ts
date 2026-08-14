/** Toggle helper for `false` | `true` | partial map (omitted keys default on). */
export function isEnabled(
  config: boolean | Record<string, boolean | undefined> | undefined,
  name: string,
): boolean {
  if (config === false) return false;
  if (config === true || config === undefined) return true;
  return config[name] !== false;
}
