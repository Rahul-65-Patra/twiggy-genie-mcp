
import {
  McpServer
} from "@modelcontextprotocol/sdk/server/mcp.js";

import { z } from "zod";

import type {
  McpUserContext
} from "../context.js";

import {
  previewOrderToolSchema,
  placeOrderToolSchema,
  trackOrderToolSchema,
  cancelOrderToolSchema
} from "../schemas.js";

import {
  executeMcpTool
} from "../response.js";

import {
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder
} from "../../services/order.service.js";

const outputSchema = {

  success: z.boolean(),

  data: z.unknown().optional(),

  error: z.object({

    code: z.string(),

    message: z.string()

  }).optional()
};

export function registerOrderTools(
  server: McpServer,
  context: McpUserContext
): void {

  // ======================================
  // TOOL 5: PREVIEW ORDER
  // ======================================

  server.registerTool(

    "preview_order",

    {
      title: "Preview Order",

      description: `
Validate the authenticated user's cart and generate
an order preview.

Returns the order summary, actual total,
confirmation ID, expiry, and confirmation requirements.

This tool does not place an order.

Present the returned summary to the user and wait
for explicit approval before calling place_order.

Orders above INR 2000 require additional approval
through the supported user-facing approval flow.
      `.trim(),

      inputSchema:
        previewOrderToolSchema.shape,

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

          previewOrderToolSchema.parse(
            args
          );

          return previewOrder(
            context.userId
          );
        }
      );
    }
  );

  // ======================================
  // TOOL 6: PLACE ORDER
  // ======================================

  server.registerTool(

    "place_order",

    {
      title: "Place Confirmed Order",

      description: `
Place an order using a valid confirmation ID
returned by preview_order.

Only invoke this tool after the user has reviewed
the actual order summary and explicitly approved it.

The backend validates confirmation ownership,
expiry, cart version, cart contents, prices,
dietary restrictions, allergens, and budget.

High-value orders require additional recorded
approval steps.

Never fabricate a confirmation ID or attempt
to bypass approval requirements.

If the confirmation is invalid or expired,
request a new preview and fresh user approval.
      `.trim(),

      inputSchema:
        placeOrderToolSchema.shape,

      outputSchema,

      annotations: {

        readOnlyHint: false,

        destructiveHint: true,

        idempotentHint: false,

        openWorldHint: false
      }
    },

    async (args) => {

      return executeMcpTool(
        async () => {

          const input =
            placeOrderToolSchema.parse(
              args
            );

          return placeOrder(
            context.userId,
            input
          );
        }
      );
    }
  );

  // ======================================
  // TOOL 7: TRACK ORDER
  // ======================================

  server.registerTool(

    "track_order",

    {
      title: "Track Order",

      description: `
Retrieve the current status of an order belonging
to the authenticated user.

Use an actual order ID returned by place_order.

Possible simulated statuses include PLACED,
ACCEPTED, PREPARING, OUT_FOR_DELIVERY,
DELIVERED, and CANCELLED.

Never invent delivery status or access orders
belonging to another user.
      `.trim(),

      inputSchema:
        trackOrderToolSchema.shape,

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

          const input =
            trackOrderToolSchema.parse(
              args
            );

          return trackOrder(
            context.userId,
            input.orderId
          );
        }
      );
    }
  );

  // ======================================
  // TOOL 8: CANCEL ORDER
  // ======================================

  server.registerTool(

    "cancel_order",

    {
      title: "Cancel Order",

      description: `
Cancel an order belonging to the authenticated user.

Only invoke this tool when the user explicitly
requests cancellation.

Use an actual order ID.

Cancellation is permitted only when the order
status satisfies the backend cancellation policy.

Do not cancel delivered or otherwise
non-cancellable orders.
      `.trim(),

      inputSchema:
        cancelOrderToolSchema.shape,

      outputSchema,

      annotations: {

        readOnlyHint: false,

        destructiveHint: true,

        idempotentHint: false,

        openWorldHint: false
      }
    },

    async (args) => {

      return executeMcpTool(
        async () => {

          const input =
            cancelOrderToolSchema.parse(
              args
            );

          return cancelOrder(
            context.userId,
            input.orderId
          );
        }
      );
    }
  );
}
