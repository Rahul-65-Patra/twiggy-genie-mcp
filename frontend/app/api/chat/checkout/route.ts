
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

const checkoutSchema = z.discriminatedUnion(
  "action",
  [
    z.object({

      action: z.literal("approve"),

      confirmationId:
        z.string().min(1).max(200),

      confirmed: z.literal(true)
    }),

    z.object({

      action: z.literal("approve-extra"),

      confirmationId:
        z.string().min(1).max(200),

      approvalChallenge:
        z.string().min(1).max(500),

      confirmed: z.literal(true)
    }),

    z.object({

      action: z.literal("place"),

      confirmationId:
        z.string().min(1).max(200),

      confirmed: z.literal(true)
    }),

    z.object({

      action: z.literal("cancel"),

      orderId:
        z.string().min(1).max(100),

      confirmed: z.literal(true)
    })
  ]
);

export const runtime = "nodejs";

export async function POST(
  request: Request
) {

  try {

    const origin =
      request.headers.get("origin");

    if (
      origin &&
      origin !== new URL(request.url).origin
    ) {

      return Response.json(
        {
          error: "Invalid request origin"
        },
        {
          status: 403
        }
      );
    }

    const { token } =
      await authenticateAIRequest(request);

    const parsed = checkoutSchema.safeParse(
      await request.json()
    );

    if (!parsed.success) {

      return Response.json(
        {
          error: "Explicit confirmation is required"
        },
        {
          status: 400
        }
      );
    }

    const input = parsed.data;

    // FIRST APPROVAL

    if (input.action === "approve") {

      const result = await backendRequest(
        "/api/orders/approve",
        token,
        {
          method: "POST",

          body: JSON.stringify({

            confirmationId:
              input.confirmationId,

            confirmed: true
          })
        }
      );

      return Response.json(result);
    }

    // HIGH VALUE APPROVAL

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

            confirmed: true
          })
        }
      );

      return Response.json(result);
    }

    // FINAL PLACEMENT OR CANCELLATION

    const client =
      await createTwiggyMcpClient(token);

    try {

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
                orderId: input.orderId
              }
            }
      );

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

      await closeMcpClient(client);
    }

  } catch (error) {

    if (error instanceof BackendError) {

      return Response.json(
        {
          error: error.message
        },
        {
          status: error.status
        }
      );
    }

    return Response.json(
      {
        error: "Checkout could not be completed"
      },
      {
        status: 500
      }
    );
  }
}
