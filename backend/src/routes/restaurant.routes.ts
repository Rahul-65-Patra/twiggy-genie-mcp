
import { Router } from "express";

import {
  requireAuth
} from "../middleware/auth.middleware.js";

import {
  searchRestaurantsController,
  getMenuController
} from "../controllers/restaurant.controller.js";

const router = Router();

// Authentication Middleware
router.use(requireAuth);

// GET /api/restaurants
router.get(
  "/",
  searchRestaurantsController
);

// GET /api/restaurants/search
router.get(
  "/search",
  searchRestaurantsController
);

// GET /api/restaurants/:restaurantId/menu
router.get(
  "/:restaurantId/menu",
  getMenuController
);

export default router;
