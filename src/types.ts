import { z } from "zod";

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: z.ZodType<any>;
}

export interface ToolModule {
  definition: ToolDefinition;
  handler: (
    args: Record<string, unknown>
  ) => Promise<{ content: { type: string; text: string }[]; isError?: boolean }>;
}

/** Standard success response helper */
export function toolResult(data: unknown): {
  content: { type: string; text: string }[];
} {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
  };
}

/** Standard error response helper */
export function toolError(message: string, details?: unknown): {
  content: { type: string; text: string }[];
  isError: boolean;
} {
  return {
    content: [
      {
        type: "text",
        text: JSON.stringify({ error: message, ...(details ? { details } : {}) }),
      },
    ],
    isError: true,
  };
}
