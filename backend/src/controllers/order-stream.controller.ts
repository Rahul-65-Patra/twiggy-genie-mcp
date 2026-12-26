import type {
  Request,
  Response,
  NextFunction
} from "express";

import { z } from "zod";

import { trackOrder } from "../services/order.service.js";

import { ApiError } from "../utils/ApiError.js";

const paramsSchema = z.object({
  orderId: z.string().uuid()
});

const TERMINAL_STATUSES = new Set([
  "DELIVERED",
  "CANCELLED",
  "CANCELED"
]);

export async function streamOrderController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  let timer: ReturnType<typeof setInterval> | undefined;
  let closed = false;
  let reading = false;

  function cleanup() {
    closed = true;

    if (timer) {
      clearInterval(timer);
    }
  }

  res.once("close", cleanup);

  try {
    const userId = req.userId;

    if (!userId) {
      throw new ApiError(401, "Unauthorized");
    }

    const { orderId } = paramsSchema.parse(
      req.params
    );

    // Verify ownership before opening the stream.
    const initialOrder = await trackOrder(
      userId,
      orderId
    );

    if (closed) return;

    res.status(200);

    res.setHeader(
      "Content-Type",
      "text/event-stream; charset=utf-8"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform"
    );

    res.setHeader(
      "X-Accel-Buffering",
      "no"
    );

    res.flushHeaders();

    let previousStatus = "";

    function publish(order: {
      orderId: string;
      status: string;
    }) {
      if (closed || res.writableEnded) return;

      if (order.status !== previousStatus) {
        previousStatus = order.status;

        const payload = {
          orderId: order.orderId,
          status: order.status,
          timestamp: new Date().toISOString()
        };

        res.write(
          `event: order-status\n` +
          `data: ${JSON.stringify(payload)}\n\n`
        );
      }

      if (TERMINAL_STATUSES.has(order.status)) {
        cleanup();
        res.end();
      }
    }

    publish(initialOrder);

    if (closed) return;

    timer = setInterval(async () => {
      if (closed || reading) return;

      reading = true;

      try {
        const order = await trackOrder(
          userId,
          orderId
        );

        publish(order);

        if (!closed) {
          res.write(": heartbeat\n\n");
        }

      } catch {
        cleanup();

        if (!res.writableEnded) {
          res.end();
        }

      } finally {
        reading = false;
      }
    }, 2000);

  } catch (error) {
    cleanup();

    if (!res.headersSent) {
      next(error);
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}