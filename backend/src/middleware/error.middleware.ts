
import type {
  Request,
  Response,
  NextFunction
} from "express";

import mongoose from "mongoose";
import { ZodError } from "zod";

import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export function notFoundHandler(
  req: Request,
  _res: Response,
  next: NextFunction
): void {

  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.path}`
    )
  );
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {

  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.issues.map(issue => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });

    return;
  }

  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message
    });

    return;
  }

  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid database input"
    });

    return;
  }

  if (error instanceof mongoose.Error.VersionError) {
    res.status(409).json({
      success: false,
      message: "Data changed. Please retry your request."
    });

    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    res.status(409).json({
      success: false,
      message: "A record with these details already exists"
    });

    return;
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON request body"
    });

    return;
  }

  if (env.NODE_ENV !== "production") {
    console.error(error);
  } else {
    console.error("Unexpected API error");
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
}
