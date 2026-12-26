import { Router } from "express";

import { requireAuth } from
  "../middleware/auth.middleware.js";

import {
  createGroupController,
  joinGroupController,
  getGroupController,
  updateGroupItemController,
  prepareGroupController,
  closeGroupController
} from "../controllers/group-order.controller.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  createGroupController
);

router.post(
  "/:groupId/join",
  joinGroupController
);

router.get(
  "/:groupId",
  getGroupController
);

router.put(
  "/:groupId/items",
  updateGroupItemController
);

router.post(
  "/:groupId/prepare",
  prepareGroupController
);

router.post(
  "/:groupId/close",
  closeGroupController
);

export default router;