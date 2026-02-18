/**
 * Minimal Zod → JSON Schema converter for MCP inputSchema.
 * Handles the Zod types we actually use: object, string, number, boolean, array, enum, optional, default.
 */
import { z } from "zod";

export function zodToJsonSchema(schema: z.ZodType<any>): Record<string, any> {
  return convert(schema);
}

function convert(schema: z.ZodType<any>): Record<string, any> {
  // Unwrap ZodDefault
  if (schema instanceof z.ZodDefault) {
    const inner = convert((schema as any)._def.innerType);
    inner.default = (schema as any)._def.defaultValue();
    return inner;
  }

  // Unwrap ZodOptional
  if (schema instanceof z.ZodOptional) {
    return convert((schema as any)._def.innerType);
  }

  // ZodObject
  if (schema instanceof z.ZodObject) {
    const shape = (schema as any)._def.shape();
    const properties: Record<string, any> = {};
    const required: string[] = [];

    for (const [key, value] of Object.entries(shape)) {
      properties[key] = convert(value as z.ZodType<any>);
      const desc = (value as any)._def?.description;
      if (desc) properties[key].description = desc;

      // Required if not optional and not defaulted
      if (
        !(value instanceof z.ZodOptional) &&
        !(value instanceof z.ZodDefault)
      ) {
        required.push(key);
      }
    }

    const result: Record<string, any> = { type: "object", properties };
    if (required.length > 0) result.required = required;
    return result;
  }

  // ZodString
  if (schema instanceof z.ZodString) {
    const result: Record<string, any> = { type: "string" };
    if ((schema as any)._def.description) {
      result.description = (schema as any)._def.description;
    }
    return result;
  }

  // ZodNumber
  if (schema instanceof z.ZodNumber) {
    const result: Record<string, any> = { type: "number" };
    for (const check of (schema as any)._def.checks || []) {
      if (check.kind === "min") result.minimum = check.value;
      if (check.kind === "max") result.maximum = check.value;
    }
    return result;
  }

  // ZodBoolean
  if (schema instanceof z.ZodBoolean) {
    return { type: "boolean" };
  }

  // ZodArray
  if (schema instanceof z.ZodArray) {
    const items = convert((schema as any)._def.type);
    const result: Record<string, any> = { type: "array", items };
    for (const check of (schema as any)._def.checks || []) {
      if (check.kind === "min") result.minItems = check.value;
      if (check.kind === "max") result.maxItems = check.value;
    }
    return result;
  }

  // ZodEnum
  if (schema instanceof z.ZodEnum) {
    return {
      type: "string",
      enum: (schema as any)._def.values,
    };
  }

  // ZodLiteral
  if (schema instanceof z.ZodLiteral) {
    return { type: typeof (schema as any)._def.value, const: (schema as any)._def.value };
  }

  // Fallback
  return {};
}
