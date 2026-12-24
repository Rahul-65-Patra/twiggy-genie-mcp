
import {
  McpServer
} from "@modelcontextprotocol/sdk/server/mcp.js";

import { z } from "zod";

import type {
  McpUserContext
} from "../context.js";

import {
  addToCartToolSchema,
  viewCartToolSchema
} from "../schemas.js";

import {
  executeMcpTool
} from "../response.js";

import {
  addToCart,
  viewCart
} from "../../services/cart.service.js";

const outputSchema = {

  success: z.boolean(),

  data: z.unknown().optional(),

  error: z.object({

    code: z.string(),

    message: z.string()

  }).optional()
};

export function registerCartTools(
  server: McpServer,
  context: McpUserContext
): void {

  // ======================================
  // TOOL 3: ADD TO CART
  // ======================================

  server.registerTool(

    "add_to_cart",

    {
      title: "Add Item to Cart",

      description: `
Add an available dish to the authenticated user's cart.

Use a valid dish ID obtained from get_menu.

Specify the requested quantity and supported cart
constraints.

The backend validates dietary restrictions,
allergens, restaurant availability, and budget.

This operation changes the cart but does not
place an order.

Do not automatically retry this operation after
an uncertain network failure. Check view_cart first.
      `.trim(),

      inputSchema:
        addToCartToolSchema.shape,

      outputSchema,

      annotations: {

        readOnlyHint: false,

        destructiveHint: false,

        idempotentHint: false,

        openWorldHint: false
      }
    },

    async (args) => {

      return executeMcpTool(
        async () => {

          const input =
            addToCartToolSchema.parse(
              args
            );

          return addToCart(
            context.userId,
            input
          );
        }
      );
    }
  );

  // ======================================
  // TOOL 4: VIEW CART
  // ======================================

  server.registerTool(

    "view_cart",

    {
      title: "View Shopping Cart",

      description: `
Retrieve the authenticated user's current cart.

Returns selected dishes, quantities, prices,
subtotal, delivery fee, total, and budget information.

Use this tool before checkout and after
cart modifications.

Never access another user's cart.
      `.trim(),

      inputSchema:
        viewCartToolSchema.shape,

      outputSchema,

      annotations: {

        readOnlyHint: true,

        destructiveHint: false,

        idempotentHint: true,

        openWorldHint: false
      }
    },

    async (args) => {

      return executeMcpTool(
        async () => {

          viewCartToolSchema.parse(
            args
          );

          return viewCart(
            context.userId
          );
        }
      );
    }
  );
}
