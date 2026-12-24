
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { env } from "../config/env.js";

import {
  evalTokenSchema
} from "../schemas/auth.schema.js";

import {
  createEvalUser
} from "../services/auth.service.js";

import { ApiError } from "../utils/ApiError.js";

export async function createEvalTokenController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {

  try {
    if (!env.ENABLE_EVAL_TOKEN) {
      throw new ApiError(
        404,
        "Evaluation endpoint is disabled"
      );
    }

    const input = evalTokenSchema.parse(req.body);

    const result = await createEvalUser(input);

    res.status(200).json({
      token: result.token 
    });

  } catch (error) { 
    next(error);
  }
}
