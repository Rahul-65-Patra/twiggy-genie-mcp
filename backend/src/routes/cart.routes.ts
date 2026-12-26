
import { Router } from "express";

import {
  requireAuth
} from "../middleware/auth.middleware.js";

import {
  addToCartController,
  viewCartController,
  updateQuantityController,
  removeCartItemController,
  clearCartController
} from "../controllers/cart.controller.js";

const router = Router();

// ======================================
// AUTHENTICATION MIDDLEWARE
// ======================================

router.use(requireAuth);

// ======================================
// VIEW CART
// GET /api/cart
// ======================================

router.get(
  "/",
  viewCartController
);

// ======================================
// ADD ITEM TO CART
// POST /api/cart/items
// ======================================

router.post(
  "/items",
  addToCartController
);

// ======================================
// EXISTING ADD TO CART ENDPOINT
// POST /api/cart/add
// ======================================

router.post(
  "/add",
  addToCartController
);

// ======================================
// UPDATE CART ITEM QUANTITY
// PATCH /api/cart/items/:dishId
// ======================================

router.patch(
  "/items/:dishId",
  updateQuantityController
);

// ======================================
// REMOVE ITEM FROM CART
// DELETE /api/cart/items/:dishId
// ======================================

router.delete(
  "/items/:dishId",
  removeCartItemController
);

// ======================================
// CLEAR ENTIRE CART
// DELETE /api/cart/clear
// ======================================

router.delete(
  "/clear",
  clearCartController
);

// ======================================
// EXPORT ROUTER
// ======================================

export default router;
