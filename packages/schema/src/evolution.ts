import type * as v from "valibot";

type AnySchema = v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>;
type SchemaMap = Record<string, AnySchema>;

type ObjectSchema = AnySchema & {
  type: "object";
  entries: Record<string, AnySchema>;
};

function asObjectSchema(name: string, schema: AnySchema): ObjectSchema {
  if (schema.type !== "object" || !("entries" in schema)) {
    throw new Error(`event "${name}" schema must be v.object(...) for evolution checks`);
  }
  return schema as ObjectSchema;
}

function objectKeys(schema: ObjectSchema): Set<string> {
  return new Set(Object.keys(schema.entries));
}

function isOptionalField(schema: AnySchema): boolean {
  return schema.type === "optional" || schema.type === "nullish";
}

/** Assert schema evolution only adds optional fields (PRD §9.1). Call in CI when bumping schemaVersion. */
export function assertBackwardCompatible(previous: SchemaMap, next: SchemaMap): void {
  for (const [name, prevSchema] of Object.entries(previous)) {
    const nextSchema = next[name];
    if (!nextSchema) {
      throw new Error(`event "${name}" removed — breaking change`);
    }

    const prevKeys = objectKeys(asObjectSchema(name, prevSchema));
    const nextEntries = asObjectSchema(name, nextSchema).entries;

    for (const [key, entry] of Object.entries(nextEntries)) {
      if (!prevKeys.has(key) && !isOptionalField(entry)) {
        throw new Error(`event "${name}" added required field "${key}" — must be optional`);
      }
    }
  }
}
