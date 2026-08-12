export type PathRedactor = (path: string) => string;

export function redactNumericSegments(path: string): string {
  return path.replace(/\/\d+(?=\/|$)/g, "/:id");
}

export function redactUuidSegments(path: string): string {
  return path.replace(
    /\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?=\/|$)/gi,
    "/:id",
  );
}

export function combineRedactors(...fns: PathRedactor[]): PathRedactor {
  return (path) => fns.reduce((p, fn) => fn(p), path);
}
