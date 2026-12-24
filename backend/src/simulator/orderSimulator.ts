
import { Order } from "../models/Order.js";

type ActiveStatus =
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY";

const transitions = {
  PLACED: {
    next: "ACCEPTED",
    delay: 10000
  },

  ACCEPTED: {
    next: "PREPARING",
    delay: 20000
  },

  PREPARING: {
    next: "OUT_FOR_DELIVERY",
    delay: 20000
  },

  OUT_FOR_DELIVERY: {
    next: "DELIVERED",
    delay: 0
  }
} as const;

let timer: ReturnType<
  typeof setInterval
> | null = null;

let running = false;

export async function processOrderStatuses() {

  if (running) {
    return;
  }

  running = true;

  try {

    const now = new Date();

    const orders = await Order.find({
      status: {
        $in: [
          "PLACED",
          "ACCEPTED",
          "PREPARING",
          "OUT_FOR_DELIVERY"
        ]
      },

      nextStatusAt: {
        $lte: now
      }
    }).limit(100);

    for (const order of orders) {

      const transition = transitions[
        order.status as ActiveStatus
      ];

      if (!transition) {
        continue;
      }

      const transitionTime =
        order.nextStatusAt ?? now;

      const nextStatusAt =
        transition.next === "DELIVERED"
          ? null
          : new Date(
              transitionTime.getTime() +
              transition.delay
            );

      await Order.updateOne(
        {
          _id: order._id,

          status: order.status,

          nextStatusAt: order.nextStatusAt
        },
        {
          $set: {
            status: transition.next,
            nextStatusAt
          },

          $push: {
            statusHistory: {
              status: transition.next,
              timestamp: transitionTime
            }
          }
        }
      );
    }

  } catch (error) {

    console.error(
      "Order simulator failed:",
      error
    );

  } finally {

    running = false;
  }
}

export function startOrderSimulator() {

  if (timer) {
    return;
  }

  void processOrderStatuses();

  timer = setInterval(
    () => {
      void processOrderStatuses();
    },
    2000
  );

  console.log("Order simulator started");
}

export function stopOrderSimulator() {

  if (timer) {

    clearInterval(timer);

    timer = null;
  }
}
