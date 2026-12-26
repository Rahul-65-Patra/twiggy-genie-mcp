
import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  addToCartSchema,
  updateQuantitySchema,
  dishIdSchema
} from "../schemas/commerce.schema.js";

import {
  addToCart,
  viewCart,
  updateCartQuantity,
  removeCartItem,
  clearCart
} from "../services/cart.service.js";

import { ApiError } from "../utils/ApiError.js";

// ======================================
// GET AUTHENTICATED USER ID
// ======================================

function getUserId(req: Request): string {

  if (!req.userId) {
    throw new ApiError(401, "Unauthorized");
  }

  return req.userId;
}

// ======================================
// ADD ITEM TO CART
// POST /api/cart/items
// POST /api/cart/add
// ======================================

export async function addToCartController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const input = addToCartSchema.parse(
      req.body
    );

    const cart = await addToCart(
      getUserId(req),
      input
    );

    res.status(200).json({
      success: true,
      message: "Item added to cart",
      cart
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// VIEW CART
// GET /api/cart
// ======================================

export async function viewCartController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const cart = await viewCart(
      getUserId(req)
    );

    res.status(200).json({
      success: true,
      cart
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// UPDATE CART ITEM QUANTITY
// PATCH /api/cart/items/:dishId
// ======================================

export async function updateQuantityController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const dishId = dishIdSchema.parse(
      req.params.dishId
    );

    const input = updateQuantitySchema.parse(
      req.body
    );

    const cart = await updateCartQuantity(
      getUserId(req),
      dishId,
      input.quantity
    );

    res.status(200).json({
      success: true,
      message: "Cart quantity updated",
      cart
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// REMOVE ITEM FROM CART
// DELETE /api/cart/items/:dishId
// ======================================

export async function removeCartItemController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const dishId = dishIdSchema.parse(
      req.params.dishId
    );

    const cart = await removeCartItem(
      getUserId(req),
      dishId
    );

    res.status(200).json({
      success: true,
      message: "Item removed from cart",
      cart
    });

  } catch (error) {

    next(error);
  }
}

// ======================================
// CLEAR ENTIRE CART
// DELETE /api/cart/clear
// ======================================

export async function clearCartController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    const cart = await clearCart(
      getUserId(req)
    );

    res.status(200).json({
      success: true,
      message: "Cart cleared",
      cart
    });

  } catch (error) {

    next(error);
  }
}
