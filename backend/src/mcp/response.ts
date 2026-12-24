
import type {
  CallToolResult
} from "@modelcontextprotocol/sdk/types.js";

import { ZodError } from "zod";

import {
  ApiError
} from "../utils/ApiError.js";

import {
  redactSensitiveData
} from "../utils/security.js";

export const toolOutputSchema = {
  type: "object" as const
};

export function mcpSuccess(
  data: unknown
): CallToolResult {

  const payload = {

    success: true,

    data: redactSensitiveData(data)
  };

  return {

    content: [
      {
        type: "text",

        text: JSON.stringify(
          payload,
          null,
          2
        )
      }
    ],

    structuredContent: payload,

    isError: false
  };
}

export function mcpError(
  error: unknown
): CallToolResult {

  let message =
    "The requested operation could not be completed.";

  let code = "INTERNAL_ERROR";

  if (error instanceof ZodError) {

    code = "VALIDATION_ERROR";

    message = error.issues
      .map(issue => {

        const path =
          issue.path.join(".");

        return path
          ? `${path}: ${issue.message}`
          : issue.message;

      })
      .join("; ");

  } else if (
    error instanceof ApiError
  ) {

    code = "COMMERCE_ERROR";

    message = error.message;

  } else {

    console.error(
      "[MCP] Unexpected tool error"
    );
  }

  const payload = {

    success: false,

    error: {
      code,
      message
    }
  };

  return {

    content: [
      {
        type: "text",

        text: JSON.stringify(
          payload,
          null,
          2
        )
      }
    ],

    structuredContent: payload,

    isError: true
  };
}

export async function executeMcpTool(
  operation: () => Promise<unknown>
): Promise<CallToolResult> {

  try {

    const result = await operation();

    return mcpSuccess(result);

  } catch (error) {

    return mcpError(error);
  }
}
