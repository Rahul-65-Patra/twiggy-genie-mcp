
import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  signupSchema,
  loginSchema,
  updateProfileSchema
} from "../schemas/auth.schema.js";

import {
  signupUser,
  loginUser,
  getUserProfile,
  updateUserProfile
} from "../services/auth.service.js";

import { ApiError } from "../utils/ApiError.js";

// ======================================
// POST /api/auth/signup
// ======================================

export async function signupController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {

  try {
    const input = signupSchema.parse(req.body);

    const result = await signupUser(input);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      ...result
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// POST /api/auth/login
// ======================================

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {

  try {
    const input = loginSchema.parse(req.body);

    const result = await loginUser(input);

    res.status(200).json({
      success: true,
      message: "Login successful",
      ...result
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// GET /api/auth/profile
// ======================================

export async function getProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {

  try {
    if (!req.userId) {
      throw new ApiError(401, "Unauthorized");
    }

    const user = await getUserProfile(req.userId);

    res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    next(error);
  }
}

// ======================================
// PATCH /api/auth/profile
// ======================================

export async function updateProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {

  try {
    if (!req.userId) {
      throw new ApiError(401, "Unauthorized");
    }

    const input = updateProfileSchema.parse(
      req.body
    );

    const user = await updateUserProfile(
      req.userId,
      input
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user
    });

  } catch (error) {
    next(error);
  }
}
