
import { Router } from "express";

import {
  requireAuth
} from "../middleware/auth.middleware.js";

import {
  searchRestaurantsController,
  getMenuController
} from "../controllers/restaurant.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/search",
  searchRestaurantsController
);

router.get(
  "/:restaurantId/menu",
  getMenuController
);

export default router;
