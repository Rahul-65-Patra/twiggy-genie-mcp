
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  createEvalTokenController
} from "../controllers/eval.controller.js";



const router = Router();

const evalLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 120,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many evaluation requests"
  }
});

router.post(
  "/token",
  evalLimiter,
  createEvalTokenController
);

export default router;
