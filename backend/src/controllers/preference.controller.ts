import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  getUserPreferences
} from "../services/preference.service.js";

import {
  ApiError
} from "../utils/ApiError.js";

export async function getPreferencesController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.userId) {
      throw new ApiError(
        401,
        "Unauthorized"
      );
    }

    const preferences =
      await getUserPreferences(
        req.userId
      );

    res.setHeader(
      "Cache-Control",
      "private, no-store"
    );

    res.status(200).json({
      success: true,
      preferences
    });

  } catch (error) {
    next(error);
  }
}