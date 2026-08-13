import * as v from "valibot";
import { toJsonSchema } from "@valibot/to-json-schema";
import type { EventProperties, ValidationResult, Validator } from "@hyperreal/landscape-core";

type AnySchema = v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>;

/** Map of event name → Valibot schema. */
export type EventSchemaMap = Record<string, AnySchema>;

/** JSON Schema document (draft-07-compatible object). */
export type JsonSchema = Record<string, unknown>;

/** Host-facing contract produced by {@link generateContract}. */
export interface EventContract {
  schemaVersion: string;
  events: Record<string, JsonSchema>;
}

/** Result of {@link defineEvents}: schemas, version, and a core-compatible validator. */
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

/**
 * Builds a typed event registry and {@link Validator} from Valibot schemas.
 * @param schemas Event name → Valibot object schema map.
 * @param options.schemaVersion Attached to validated events. Default: `"1"`.
 */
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

/**
 * Convenience wrapper for a single named Valibot event schema.
 * @param name Event name.
 * @param schema Valibot schema for the event properties.
 */
export function defineEvent<TName extends string, TSchema extends AnySchema>(
  name: TName,
  schema: TSchema,
  options: { schemaVersion?: string } = {},
): DefinedEvents<Record<TName, TSchema>> {
  return defineEvents({ [name]: schema } as Record<TName, TSchema>, options);
}

/**
 * Introspects Valibot event schemas into a JSON Schema contract (PRD §9.1).
 * Suitable for docs or host ingestion OpenAPI `components.schemas`.
 */
export function generateContract<TSchemas extends EventSchemaMap>(
  defined: DefinedEvents<TSchemas>,
): EventContract {
  const events: Record<string, JsonSchema> = {};
  for (const [name, schema] of Object.entries(defined.schemas)) {
    events[name] = toJsonSchema(schema) as JsonSchema;
  }
  return { schemaVersion: defined.schemaVersion, events };
}

export { assertBackwardCompatible } from "./evolution.js";
export { v };
