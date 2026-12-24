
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

router.use(requireAuth);

router.get(
  "/",
  viewCartController
);

router.post(
  "/add",
  addToCartController
);

router.patch(
  "/items/:dishId",
  updateQuantityController
);

router.delete(
  "/items/:dishId",
  removeCartItemController
);

router.delete(
  "/clear",
  clearCartController
);

export default router;
