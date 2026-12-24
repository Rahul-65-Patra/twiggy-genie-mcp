
import type {
  Request,
  Response,
  NextFunction
} from "express";

import mongoose from "mongoose";

import { User } from "../models/User.js";
import { verifyToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export async function authenticateToken(
  authorization: string | undefined
): Promise<string> {

  if (!authorization) {
    throw new ApiError(
      401,
      "Authorization header is required"
    );
  }

  const match = authorization.match(
    /^Bearer\s+(\S+)$/i
  );

  if (!match) {
    throw new ApiError(
      401,
      "Bearer authentication token is required"
    );
  }

  const token = match[1];

  const decoded = verifyToken(token);

  if (!mongoose.isValidObjectId(decoded.userId)) {
    throw new ApiError(401, "Invalid user identity");
  }

  const userExists = await User.exists({
    _id: decoded.userId
  });

  if (!userExists) {
    throw new ApiError(
      401,
      "User account does not exist"
    );
  }

  return decoded.userId;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {

  try {
    req.userId = await authenticateToken(
      req.headers.authorization
    );

    next();

  } catch (error) {
    next(error);
  }
}
