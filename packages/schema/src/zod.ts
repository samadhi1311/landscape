import { z } from "zod";
import type { EventProperties, ValidationResult, Validator } from "@hyperreal/landscape-core";

type AnyZodSchema = z.ZodType;

export type ZodEventSchemaMap = Record<string, AnyZodSchema>;

export interface DefinedZodEvents<TSchemas extends ZodEventSchemaMap> {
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
      properties: z.infer<TSchemas[K]> extends EventProperties
        ? z.infer<TSchemas[K]>
        : EventProperties,
    ];
  }[keyof TSchemas];
}

export function defineEventsZod<TSchemas extends ZodEventSchemaMap>(
  schemas: TSchemas,
  options: { schemaVersion?: string } = {},
): DefinedZodEvents<TSchemas> {
  const schemaVersion = options.schemaVersion ?? "1";
  const names = Object.keys(schemas);

  const validator: DefinedZodEvents<TSchemas>["validator"] = {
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

      const result = schema.safeParse(properties ?? {});
      if (!result.success) {
        return { success: false, error: result.error };
      }

      return {
        success: true,
        data: {
          name: name as keyof TSchemas & string,
          properties: result.data as EventProperties,
          schemaVersion,
        },
      };
    },
  };

  return { schemas, schemaVersion, validator, trackArgs: undefined as never };
}

export function defineEventZod<TName extends string, TSchema extends AnyZodSchema>(
  name: TName,
  schema: TSchema,
  options: { schemaVersion?: string } = {},
): DefinedZodEvents<Record<TName, TSchema>> {
  return defineEventsZod({ [name]: schema } as Record<TName, TSchema>, options);
}

export { z };
