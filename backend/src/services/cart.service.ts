import type { ClientSession } from "mongoose";

import mongoose from "mongoose";

import {
  getEffectiveBudget,
  assertWithinBudget,
  toPaise,
  fromPaise,
} from "../guardrails/budget.guard.js";

import { sanitizeDisplayText } from "../guardrails/injection.guard.js";

import { User } from "../models/User.js";
import { Cart } from "../models/Cart.js";
import { Dish } from "../models/Dish.js";
import { Restaurant } from "../models/Restaurant.js";

import { ApiError } from "../utils/ApiError.js";
import { calculateETA } from "../utils/eta.js";

import { assertDietAllowed, type Diet } from "../guardrails/diet.guard.js";

import {
  assertAllergenSafe,
  mergeAllergens,
} from "../guardrails/allergen.guard.js";

import type { AddToCartInput } from "../schemas/commerce.schema.js";

type CartDocument = InstanceType<typeof Cart>;


async function saveCartSafely(cart: CartDocument): Promise<void> {
  try {
    await cart.save();
  } catch (error) {
    if (error instanceof mongoose.Error.VersionError) {
      throw new ApiError(409, "Cart changed concurrently. Refresh and retry.");
    }
    throw error;
  }
}

export const DELIVERY_FEE = 0;

const MAX_CART_QUANTITY = 100;

// ======================================
// GET OR CREATE USER CART
// ======================================

export async function getOrCreateCart(userId: string) {
  try {
    const cart = await Cart.findOneAndUpdate(
      { userId },
      {
        $setOnInsert: {
          userId,
          items: [],
          version: 0,
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    return cart;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const cart = await Cart.findOne({
        userId,
      });

      if (cart) {
        return cart;
      }
    }

    throw error;
  }
}

// ======================================
// VALIDATE ENTIRE CART
// ======================================

export async function validateCart(
  userId: string,
  cart: CartDocument,
  session?: ClientSession,
) {
  const user = await User.findById(userId).session(session ?? null);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (cart.userId.toString() !== userId) {
    throw new ApiError(403, "Cart access denied");
  }

  const allergens = mergeAllergens(user.allergens, cart.additionalAllergens);

  const effectiveBudget = getEffectiveBudget(user.budget, cart.budgetLimit);

  const dishIds = cart.items.map((item) => item.dishId);

  const dishes = await Dish.find({
    id: { $in: dishIds },
  }).session(session ?? null);

  const restaurantIds = [...new Set(dishes.map((dish) => dish.restaurant_id))];

  const restaurants = await Restaurant.find({
    id: { $in: restaurantIds },
  }).session(session ?? null);

  const dishMap = new Map(dishes.map((dish) => [dish.id, dish]));

  const restaurantMap = new Map(restaurants.map((r) => [r.id, r]));

  let subtotalPaise = 0;
  let etaMinutes = 0;
  let totalQuantity = 0;

  const items = [];

  for (const item of cart.items) {
    const dish = dishMap.get(item.dishId);

    if (!dish) {
      throw new ApiError(404, `Dish not found: ${item.dishId}`);
    }

    const restaurant = restaurantMap.get(dish.restaurant_id);

    if (!restaurant) {
      throw new ApiError(404, "Restaurant not found");
    }

    if (!restaurant.is_open) {
      throw new ApiError(422, `${restaurant.name} is currently closed`);
    }

    if (restaurant.city !== user.city) {
      throw new ApiError(422, "Restaurant is outside your delivery city");
    }

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_CART_QUANTITY
    ) {
      throw new ApiError(400, "Invalid quantity");
    }

    assertDietAllowed(dish, user.diet, cart.requestedDiet ?? undefined);

    assertAllergenSafe(dish.allergens, allergens);

    const itemEta = calculateETA(
      dish.prep_minutes,
      restaurant.lat,
      restaurant.lng,
      user.lat,
      user.lng,
    );

    if (cart.maxEtaMinutes != null && itemEta > cart.maxEtaMinutes) {
      throw new ApiError(422, "Dish exceeds your delivery time limit");
    }

    const itemTotalPaise = toPaise(dish.price) * item.quantity;
    const itemTotal = fromPaise(itemTotalPaise);
    subtotalPaise += itemTotalPaise;

    totalQuantity += item.quantity;

    etaMinutes = Math.max(etaMinutes, itemEta);

    items.push({
      dishId: dish.id,
      restaurantId: restaurant.id,
      restaurantName: sanitizeDisplayText(restaurant.name, "Restaurant"),
      name: sanitizeDisplayText(dish.name, "Menu item"),
      quantity: item.quantity,
      unitPrice: dish.price,
      itemTotal,
      etaMinutes: itemEta,
      allergens: dish.allergens,
      veg_type: dish.veg_type,
      jain_friendly: dish.jain_friendly,
    });
  }

  if (totalQuantity > MAX_CART_QUANTITY) {
    throw new ApiError(422, "Cart quantity limit exceeded");
  }

  
  const deliveryFee = items.length > 0 ? DELIVERY_FEE : 0;
  const subtotal = fromPaise(subtotalPaise);
  const total = fromPaise(subtotalPaise + toPaise(deliveryFee));

  assertWithinBudget(total, effectiveBudget);

  return {
    cartId: cart._id.toString(),
    version: cart.version,

    items,

    subtotal: Number(subtotal.toFixed(2)),
    deliveryFee,
    total,
    totalQuantity,
    etaMinutes,

    budget: effectiveBudget,

    remainingBudget: Number((effectiveBudget - total).toFixed(2)),

    profile: {
      diet: user.diet,
      allergens: user.allergens,
      city: user.city,
      address: user.address,
      lat: user.lat,
      lng: user.lng,
      budget: user.budget,
    },

    constraints: {
      requestedDiet: cart.requestedDiet ?? null,
      additionalAllergens: allergens,
      budgetLimit: cart.budgetLimit ?? null,
      maxEtaMinutes: cart.maxEtaMinutes ?? null,
    },
  };
}

// ======================================
// ADD ITEM TO CART
// ======================================

export async function addToCart(userId: string, input: AddToCartInput) {
  const cart = await getOrCreateCart(userId);

  const dish = await Dish.findOne({
    id: input.dishId,
  });

  if (!dish) {
    throw new ApiError(404, "Dish not found");
  }

  if (input.budgetLimit !== undefined) {
    cart.budgetLimit = Math.min(
      cart.budgetLimit ?? input.budgetLimit,
      input.budgetLimit,
    );
  }

  if (input.maxEtaMinutes !== undefined) {
    cart.maxEtaMinutes = Math.min(
      cart.maxEtaMinutes ?? input.maxEtaMinutes,
      input.maxEtaMinutes,
    );
  }

  if (input.additionalAllergens) {
    cart.additionalAllergens = mergeAllergens(
      cart.additionalAllergens,
      input.additionalAllergens,
    );
  }

  if (input.requestedDiet) {
    const priority: Record<Diet, number> = {
      nonveg: 0,
      eggetarian: 1,
      veg: 2,
      jain: 3,
    };

    if (
      !cart.requestedDiet ||
      priority[input.requestedDiet] > priority[cart.requestedDiet]
    ) {
      cart.requestedDiet = input.requestedDiet;
    }
  }

  const existingItem = cart.items.find((item) => item.dishId === input.dishId);

  if (existingItem) {
    existingItem.quantity += input.quantity;
  } else {
    cart.items.push({
      dishId: dish.id,
      restaurantId: dish.restaurant_id,
      name: sanitizeDisplayText(dish.name, "Menu item"),
      quantity: input.quantity,
      unitPrice: dish.price,
    });
  }

  cart.version += 1;

  const result = await validateCart(userId, cart);

  await saveCartSafely(cart);

  return result;
}

// ======================================
// VIEW CART
// ======================================

export async function viewCart(userId: string) {
  const cart = await getOrCreateCart(userId);

  try {
    const result = await validateCart(userId, cart);

    return {
      ...result,
      valid: true,
    };
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return {
      cartId: cart._id.toString(),
      version: cart.version,
      items: cart.items.toObject(),
      valid: false,
      validationError: error.message,
    };
  }
}

// ======================================
// UPDATE ITEM QUANTITY
// ======================================

export async function updateCartQuantity(
  userId: string,
  dishId: string,
  quantity: number,
) {
  if (
    !Number.isInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_CART_QUANTITY
  ) {
    throw new ApiError(400, "Invalid quantity");
  }

  const cart = await getOrCreateCart(userId);

  const item = cart.items.find((item) => item.dishId === dishId);

  if (!item) {
    throw new ApiError(404, "Item not found in cart");
  }

  const reducing = quantity < item.quantity;

  if (quantity === 0) {
    cart.items.pull({
      dishId,
    });
  } else {
    item.quantity = quantity;
  }

  cart.version += 1;

  if (!reducing) {
    await validateCart(userId, cart);
  }

  await saveCartSafely(cart);

  return viewCart(userId);
}

// ======================================
// REMOVE CART ITEM
// ======================================

export async function removeCartItem(userId: string, dishId: string) {
  return updateCartQuantity(userId, dishId, 0);
}

// ======================================
// CLEAR CART
// ======================================

export async function clearCart(userId: string) {
  const cart = await getOrCreateCart(userId);

  cart.items.splice(0, cart.items.length);

  cart.budgetLimit = null;

  cart.maxEtaMinutes = null;

  cart.additionalAllergens = [];

  cart.requestedDiet = undefined;

  cart.version += 1;

  await saveCartSafely(cart);

  return viewCart(userId);
}
