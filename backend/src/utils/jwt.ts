
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { ApiError } from "./ApiError.js";

export interface AuthTokenPayload extends JwtPayload {
  userId: string;
}

const ISSUER = "twiggy-commerce";
const AUDIENCE = "twiggy-api";

export function generateToken(userId: string): string {
  return jwt.sign(
    {
      userId
    },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "7d",
      issuer: ISSUER,
      audience: AUDIENCE
    }
  );
}

export function verifyToken(
  token: string
): AuthTokenPayload {
  try {
    const decoded = jwt.verify(
      token,
      env.JWT_SECRET,
      {
        algorithms: ["HS256"],
        issuer: ISSUER,
        audience: AUDIENCE
      }
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string"
    ) {
      throw new Error("Invalid token payload");
    }

    return decoded as AuthTokenPayload;

  } catch {
    throw new ApiError(
      401,
      "Invalid or expired authentication token"
    );
  }
}
