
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

import {
  streamOrderController
} from "../controllers/order-stream.controller.js";

import {
  getPreferencesController
} from "../controllers/preference.controller.js";

const router = Router();

router.use(requireAuth);

// ======================================
// ORDER HISTORY
// ======================================

router.get(
  "/",
  getOrdersController
);

// ======================================
// PERSONALIZED PREFERENCES
// ======================================

router.get(
  "/preferences",
  getPreferencesController
);

// ======================================
// ORDER PREVIEW
// ======================================

router.post(
  "/preview",
  previewOrderController
);

// ======================================
// FIRST APPROVAL
// ======================================

router.post(
  "/approve",
  approveOrderController
);

// ======================================
// HIGH-VALUE APPROVAL
// ======================================

router.post(
  "/approve-extra",
  approveHighValueOrderController
);

// ======================================
// PLACE ORDER
// ======================================

router.post(
  "/place",
  placeOrderController
);

// ======================================
// LIVE SSE TRACKING
// ======================================

router.get(
  "/:orderId/stream",
  streamOrderController
);

// ======================================
// TRACK ORDER
// ======================================

router.get(
  "/:orderId",
  trackOrderController
);

// ======================================
// CANCEL ORDER
// ======================================

router.post(
  "/:orderId/cancel",
  cancelOrderController
);

export default router;
