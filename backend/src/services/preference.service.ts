import { Order } from "../models/Order.js";

import {
  sanitizeDisplayText
} from "../guardrails/injection.guard.js";

interface FavoriteDish {
  dishId: string;
  restaurantId: string;
  name: string;
  orderCount: number;
  totalQuantity: number;
  lastOrderedAt: string;
}

interface FavoriteRestaurant {
  restaurantId: string;
  orderCount: number;
}

const MAX_HISTORY = 100;
const MAX_FAVORITES = 5;

export async function getUserPreferences(
  userId: string
) {
  // Only successful delivered orders.
  // Never read another user's order history.

  const orders = await Order.find({
    userId,
    status: "DELIVERED"
  })
    .sort({ createdAt: -1 })
    .limit(MAX_HISTORY)
    .select("items createdAt total")
    .lean();

  const dishMap = new Map<
    string,
    FavoriteDish
  >();

  const restaurantMap = new Map<
    string,
    FavoriteRestaurant
  >();

  let totalOrderValue = 0;

  for (const order of orders) {
    totalOrderValue += order.total;

    const seenDishes = new Set<string>();

    const seenRestaurants =
      new Set<string>();

    const orderedAt = new Date(
      order.createdAt
    ).toISOString();

    for (const item of order.items) {
      const dishId = item.dishId;

      const restaurantId =
        item.restaurantId;

      const name = sanitizeDisplayText(
        item.name
      ).slice(0, 120);

      const existing =
        dishMap.get(dishId);

      if (existing) {
        existing.totalQuantity +=
          item.quantity;

        if (!seenDishes.has(dishId)) {
          existing.orderCount += 1;
        }

      } else {
        dishMap.set(dishId, {
          dishId,
          restaurantId,
          name,
          orderCount: 1,
          totalQuantity: item.quantity,
          lastOrderedAt: orderedAt
        });
      }

      seenDishes.add(dishId);

      if (
        !seenRestaurants.has(
          restaurantId
        )
      ) {
        const restaurant =
          restaurantMap.get(
            restaurantId
          );

        if (restaurant) {
          restaurant.orderCount += 1;

        } else {
          restaurantMap.set(
            restaurantId,
            {
              restaurantId,
              orderCount: 1
            }
          );
        }

        seenRestaurants.add(
          restaurantId
        );
      }
    }
  }

  const favoriteDishes = [
    ...dishMap.values()
  ]
    .sort((a, b) =>
      b.orderCount - a.orderCount ||
      b.totalQuantity - a.totalQuantity ||
      b.lastOrderedAt.localeCompare(
        a.lastOrderedAt
      )
    )
    .slice(0, MAX_FAVORITES);

  const favoriteRestaurants = [
    ...restaurantMap.values()
  ]
    .sort((a, b) =>
      b.orderCount - a.orderCount
    )
    .slice(0, MAX_FAVORITES);

  const averageOrderValue =
    orders.length > 0
      ? Math.round(
          totalOrderValue /
          orders.length * 100
        ) / 100
      : 0;

  return {
    hasHistory: orders.length > 0,

    analyzedOrders: orders.length,

    favoriteDishes,

    favoriteRestaurants,

    averageOrderValue,

    lastOrderedAt:
      orders.length > 0
        ? new Date(
            orders[0].createdAt
          ).toISOString()
        : null
  };
}