import * as v from "valibot";
import type { EventProperties, ValidationResult, Validator } from "@hyperreal/landscape-core";

type AnySchema = v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>;

export type EventSchemaMap = Record<string, AnySchema>;

export interface DefinedEvents<TSchemas extends EventSchemaMap> {
  schemas: TSchemas;
  schemaVersion: string;
  validator: Validator<{
    name: keyof TSchemas & string;
    properties: EventProperties;
    schemaVersion: string;
  }>;
  trackArgs: {
    [K in keyof TSchemas]: [
      name: K,
      properties: v.InferOutput<TSchemas[K]> extends EventProperties
        ? v.InferOutput<TSchemas[K]>
        : EventProperties,
    ];
  }[keyof TSchemas];
}

export function defineEvents<TSchemas extends EventSchemaMap>(
  schemas: TSchemas,
  options: { schemaVersion?: string } = {},
): DefinedEvents<TSchemas> {
  const schemaVersion = options.schemaVersion ?? "1";
  const names = Object.keys(schemas);

  const validator: DefinedEvents<TSchemas>["validator"] = {
    parse(input: unknown): ValidationResult<{
      name: keyof TSchemas & string;
      properties: EventProperties;
      schemaVersion: string;
    }> {
      if (!input || typeof input !== "object") {
        return { success: false, error: new Error("invalid event payload") };
      }
      const { name, properties } = input as {
        name?: unknown;
        properties?: unknown;
      };

      if (typeof name !== "string" || !names.includes(name)) {
        return { success: false, error: new Error(`unknown event: ${String(name)}`) };
      }

      const schema = schemas[name];
      if (!schema) {
        return { success: false, error: new Error(`missing schema: ${name}`) };
      }

      const result = v.safeParse(schema, properties ?? {});
      if (!result.success) {
        return { success: false, error: result.issues };
      }

      return {
        success: true,
        data: {
          name: name as keyof TSchemas & string,
          properties: result.output as EventProperties,
          schemaVersion,
        },
      };
    },
  };

  return { schemas, schemaVersion, validator, trackArgs: undefined as never };
}

export function defineEvent<TName extends string, TSchema extends AnySchema>(
  name: TName,
  schema: TSchema,
  options: { schemaVersion?: string } = {},
): DefinedEvents<Record<TName, TSchema>> {
  return defineEvents({ [name]: schema } as Record<TName, TSchema>, options);
}

export { assertBackwardCompatible } from "./evolution.js";
export { v };
