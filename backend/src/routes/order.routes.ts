
import { Router } from "express";

import {
  requireAuth
} from "../middleware/auth.middleware.js";

import {
  previewOrderController,
  placeOrderController,
  trackOrderController,
  getOrdersController,
  cancelOrderController,
  approveOrderController,
  approveHighValueOrderController
} from "../controllers/order.controller.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/",
  getOrdersController
);

router.post(
  "/preview",
  previewOrderController
);

router.post(
  "/approve",
  approveOrderController
);

router.post(
  "/approve-extra",
  approveHighValueOrderController
);

router.post(
  "/place",
  placeOrderController
);

router.get(
  "/:orderId",
  trackOrderController
);

router.post(
  "/:orderId/cancel",
  cancelOrderController
);

export default router;
