
import { z } from "zod";

import {
  authenticateAIRequest
} from "@/lib/ai/auth";

import {
  backendRequest,
  BackendError
} from "@/lib/ai/backend-client";

import {
  createTwiggyMcpClient,
  closeMcpClient
} from "@/lib/ai/mcp-client";

// ======================================
// CHECKOUT VALIDATION SCHEMA
// ======================================

const checkoutSchema = z.discriminatedUnion(
  "action",
  [
    // FIRST APPROVAL

    z.object({

      action: z.literal("approve"),

      confirmationId:
        z.string().uuid(),

      confirmed: z.literal(true)

    }).strict(),

    // HIGH-VALUE APPROVAL

    z.object({

      action: z.literal("approve-extra"),

      confirmationId:
        z.string().uuid(),

      approvalChallenge:
        z.string().regex(/^[a-f0-9]{64}$/),

      confirmed: z.literal(true)

    }).strict(),

    // FINAL ORDER PLACEMENT

    z.object({

      action: z.literal("place"),

      confirmationId:
        z.string().uuid(),

      confirmed: z.literal(true)

    }).strict(),

    // ORDER CANCELLATION

    z.object({

      action: z.literal("cancel"),

      orderId:
        z.string().uuid(),

      confirmed: z.literal(true)

    }).strict()
  ]
);

// ======================================
// RUNTIME CONFIGURATION
// ======================================

export const runtime = "nodejs";

// ======================================
// CHECKOUT API HANDLER
// ======================================

export async function POST(
  request: Request
) {

  try {

    // ======================================
    // ORIGIN VALIDATION
    // ======================================

    const origin =
      request.headers.get("origin");

    if (
      origin &&
      origin !== new URL(request.url).origin
    ) {

      return Response.json(
        {
          success: false,
          error: "Invalid request origin"
        },
        {
          status: 403
        }
      );
    }

    // ======================================
    // AUTHENTICATION
    // ======================================

    const { token } =
      await authenticateAIRequest(request);

    // ======================================
    // PARSE REQUEST BODY
    // ======================================

    let body: unknown;

    try {

      body = await request.json();

    } catch {

      return Response.json(
        {
          success: false,
          error: "Invalid JSON request"
        },
        {
          status: 400
        }
      );
    }

    // ======================================
    // VALIDATE CHECKOUT REQUEST
    // ======================================

    const parsed =
      checkoutSchema.safeParse(body);

    if (!parsed.success) {

      return Response.json(
        {
          success: false,

          error:
            "Invalid checkout request or explicit confirmation is missing"
        },
        {
          status: 400
        }
      );
    }

    const input = parsed.data;

    // ======================================
    // FIRST ORDER APPROVAL
    // POST /api/orders/approve
    // ======================================

    if (input.action === "approve") {

      const result = await backendRequest(
        "/api/orders/approve",
        token,
        {
          method: "POST",

          body: JSON.stringify({

            confirmationId:
              input.confirmationId,

            // Backend expects approved,
            // not confirmed.

            approved: true
          })
        }
      );

      return Response.json(result);
    }

    // ======================================
    // HIGH-VALUE ORDER APPROVAL
    // POST /api/orders/approve-extra
    // ======================================

    if (input.action === "approve-extra") {

      const result = await backendRequest(
        "/api/orders/approve-extra",
        token,
        {
          method: "POST",

          body: JSON.stringify({

            confirmationId:
              input.confirmationId,

            approvalChallenge:
              input.approvalChallenge,

            // Backend expects approved,
            // not confirmed.

            approved: true
          })
        }
      );

      return Response.json(result);
    }

    // ======================================
    // CREATE AUTHENTICATED MCP CLIENT
    // ======================================

    const client =
      await createTwiggyMcpClient(token);

    try {

      // ======================================
      // FINAL PLACEMENT OR CANCELLATION
      // ======================================

      const result = await client.callTool(

        input.action === "place"

          ? {
              name: "place_order",

              arguments: {

                confirmationId:
                  input.confirmationId
              }
            }

          : {
              name: "cancel_order",

              arguments: {

                orderId:
                  input.orderId
              }
            }
      );

      // ======================================
      // NORMALIZE MCP RESPONSE
      // ======================================

      const payload =
        result.structuredContent ??
        {
          success: !result.isError,
          data: result.content
        };

      return Response.json(
        payload,
        {
          status: result.isError
            ? 422
            : 200
        }
      );

    } finally {

      // Always close MCP connection

      await closeMcpClient(client);
    }

  } catch (error) {

    // ======================================
    // BACKEND ERROR HANDLING
    // ======================================

    if (error instanceof BackendError) {

      return Response.json(
        {
          success: false,
          error: error.message
        },
        {
          status: error.status
        }
      );
    }

    // ======================================
    // UNEXPECTED ERROR HANDLING
    // ======================================

    console.error(
      "[Checkout] Unexpected checkout error"
    );

    return Response.json(
      {
        success: false,

        error:
          "Checkout could not be completed"
      },
      {
        status: 500
      }
    );
  }
}
