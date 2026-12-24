
import { z } from "zod";

import {
  foodFiltersSchema,
  addToCartSchema,
  placeOrderSchema,
  orderIdSchema
} from "../schemas/commerce.schema.js";

// ======================================
// SEARCH RESTAURANTS
// ======================================

export const searchRestaurantsToolSchema =
  foodFiltersSchema.strict();

// ======================================
// GET RESTAURANT MENU
// ======================================

export const getMenuToolSchema =
  foodFiltersSchema.extend({

    restaurantId: z.string()
      .trim()
      .min(1)
      .max(100)
      .describe(
        "Restaurant ID returned by search_restaurants"
      )

  }).strict();

// ======================================
// ADD TO CART
// ======================================

export const addToCartToolSchema =
  addToCartSchema.strict();

// ======================================
// VIEW CART
// ======================================

export const viewCartToolSchema =
  z.object({}).strict();

// ======================================
// PREVIEW ORDER
// ======================================

export const previewOrderToolSchema =
  z.object({}).strict();

// ======================================
// PLACE ORDER
// ======================================

export const placeOrderToolSchema =
  placeOrderSchema.strict();

// ======================================
// TRACK ORDER
// ======================================

export const trackOrderToolSchema =
  z.object({

    orderId: z.string()
      .trim()
      .min(1)
      .max(100)
      .describe(
        "Order ID returned by place_order"
      )

  }).strict();

// ======================================
// CANCEL ORDER
// ======================================

export const cancelOrderToolSchema =
  trackOrderToolSchema;

// ======================================
// TYPES
// ======================================

export type SearchRestaurantsToolInput =
  z.infer<typeof searchRestaurantsToolSchema>;

export type GetMenuToolInput =
  z.infer<typeof getMenuToolSchema>;

export type AddToCartToolInput =
  z.infer<typeof addToCartToolSchema>;

export type PlaceOrderToolInput =
  z.infer<typeof placeOrderToolSchema>;

export type TrackOrderToolInput =
  z.infer<typeof trackOrderToolSchema>;

export type CancelOrderToolInput =
  z.infer<typeof cancelOrderToolSchema>;
