
import { z } from "zod";

import {
  backendRequest,
  BackendError
} from "./backend-client";

import type {
  UserProfile
} from "./types";

const profileSchema = z.object({
  id: z.string().optional(),

  name: z.string().optional(),

  email: z.string().optional(),

  city: z.string().min(1),

  diet: z.enum([
    "veg",
    "jain",
    "eggetarian",
    "nonveg"
  ]),

  allergens: z.array(z.string()),

  budget: z.number().positive(),

  address: z.unknown().optional()
});

export function extractBearerToken(
  request: Request
): string {

  const authorization =
    request.headers.get("authorization");

  if (!authorization) {
    throw new BackendError(
      401,
      "Authentication required"
    );
  }

  const match = authorization.match(
    /^Bearer\s+(\S+)$/i
  );

  if (!match) {
    throw new BackendError(
      401,
      "Invalid authorization header"
    );
  }

  return match[1];
}

export async function authenticateAIRequest(
  request: Request
): Promise<{
  token: string;
  profile: UserProfile;
}> {

  const token =
    extractBearerToken(request);

  const response = await backendRequest<any>(
    "/api/auth/profile",
    token
  );

  const raw =
    response?.data?.user ??
    response?.data?.profile ??
    response?.data ??
    response?.user ??
    response?.profile ??
    response;

  const profile = profileSchema.parse({
    ...raw,

    id: raw.id ?? raw._id,

    city: raw.city ?? raw.address?.city,

    diet: raw.diet ?? raw.dietaryPreference,

    budget: raw.budget ?? raw.defaultBudget,

    allergens: raw.allergens ?? []
  });

  return {
    token,
    profile
  };
}
