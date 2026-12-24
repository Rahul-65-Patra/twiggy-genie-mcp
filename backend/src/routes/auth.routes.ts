
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  signupController,
  loginController,
  getProfileController,
  updateProfileController
} from "../controllers/auth.controller.js";

import {
  requireAuth
} from "../middleware/auth.middleware.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many authentication requests. Try again later."
  }
});

router.post(
  "/signup",
  authLimiter,
  signupController
);

router.post(
  "/login",
  authLimiter,
  loginController
);

router.get(
  "/profile",
  requireAuth,
  getProfileController
);

router.patch(
  "/profile",
  requireAuth,
  updateProfileController
);

export default router;
