
import {
  tool,
  jsonSchema,
  type ToolSet
} from "ai";

import { z } from "zod";

import type {
  Client
} from "@modelcontextprotocol/sdk/client/index.js";

import {
  backendRequest,
  BackendError
} from "./backend-client";

export const ALLOWED_MCP_TOOLS = new Set([
  "search_restaurants",
  "get_menu",
  "add_to_cart",
  "view_cart",
  "preview_order",
  "track_order"
]);

export function isAllowedMcpTool(
  name: string
): boolean {

  return ALLOWED_MCP_TOOLS.has(name);
}

function safeError(error: unknown) {

  return {
    success: false,

    error: {
      message:
        error instanceof BackendError
          ? error.message
          : "The operation could not be completed."
    }
  };
}

export async function createGenieTools(
  client: Client,
  token: string
): Promise<ToolSet> {

  const result = await client.listTools();

  const tools: ToolSet = {};

  for (const definition of result.tools) {

    if (!isAllowedMcpTool(definition.name)) {
      continue;
    }

    const name = definition.name;

    tools[name] = tool({
      description:
        definition.description ?? name,

      inputSchema: jsonSchema<
        Record<string, unknown>
      >(definition.inputSchema as any),

      execute: async (args) => {

        try {

          const result = await client.callTool({
            name,
            arguments: args
          });

          if (result.structuredContent) {
            return result.structuredContent;
          }

          return {
            success: !result.isError,
            data: result.content
          };

        } catch (error) {

          console.error(
            `[Genie] MCP tool failed: ${name}`
          );

          return safeError(error);
        }
      }
    });
  }

  // =====================================
  // UPDATE CART QUANTITY
  // =====================================

  tools.update_cart_quantity = tool({

    description: `
Change the quantity of an existing cart item.
Use the actual dish ID from view_cart.
Quantity zero removes the item.
Only execute when the user requests a change.
    `.trim(),

    inputSchema: z.object({

      dishId: z.string().min(1).max(100),

      quantity: z.number()
        .int()
        .min(0)
        .max(100)
    }),

    execute: async ({
      dishId,
      quantity
    }) => {

      try {

        return await backendRequest(
          `/api/cart/items/${encodeURIComponent(dishId)}`,
          token,
          {
            method: "PATCH",

            body: JSON.stringify({
              quantity
            })
          }
        );

      } catch (error) {

        return safeError(error);
      }
    }
  });

  // =====================================
  // REMOVE CART ITEM
  // =====================================

  tools.remove_cart_item = tool({

    description: `
Remove an existing item from the user's cart.
Use the actual dish ID from view_cart.
Only execute when the user requests removal.
    `.trim(),

    inputSchema: z.object({
      dishId: z.string().min(1).max(100)
    }),

    execute: async ({ dishId }) => {

      try {

        return await backendRequest(
          `/api/cart/items/${encodeURIComponent(dishId)}`,
          token,
          {
            method: "DELETE"
          }
        );

      } catch (error) {

        return safeError(error);
      }
    }
  });

  for (const name of ALLOWED_MCP_TOOLS) {

    if (!tools[name]) {
      throw new Error(
        `Required MCP tool missing: ${name}`
      );
    }
  }

  return tools;
}
