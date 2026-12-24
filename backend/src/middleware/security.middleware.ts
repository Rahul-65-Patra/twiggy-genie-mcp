
import type {
  Request,
  Response,
  NextFunction
} from "express";

import { ApiError } from "../utils/ApiError.js";

export function hasUnsafeKeys(
  value: unknown,
  depth = 0
): boolean {

  if (depth > 20) {
    return true;
  }

  if (Array.isArray(value)) {

    return value.some(
      item => hasUnsafeKeys(
        item,
        depth + 1
      )
    );
  }

  if (
    value === null ||
    typeof value !== "object"
  ) {
    return false;
  }

  for (
    const [key, item] of
    Object.entries(value)
  ) {

    if (
      key.startsWith("$") ||
      key.includes(".") ||
      key === "__proto__" ||
      key === "prototype" ||
      key === "constructor"
    ) {
      return true;
    }

    if (
      hasUnsafeKeys(item, depth + 1)
    ) {
      return true;
    }
  }

  return false;
}

export function securityMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {

  if (
    hasUnsafeKeys(req.body) ||
    hasUnsafeKeys(req.query) ||
    hasUnsafeKeys(req.params)
  ) {

    next(
      new ApiError(
        400,
        "Unsafe request parameters detected"
      )
    );

    return;
  }

  next();
}
