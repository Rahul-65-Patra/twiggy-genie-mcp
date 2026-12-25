import { config } from "./config.js";

import type {
  EvalProfile,
  CommerceCart,
  CommerceOrder,
  CommerceState,
} from "./types.js";

export async function apiRequest<T>(
  endpoint: string,
  token?: string,
  method = "GET",
  body?: unknown
): Promise<T> {
  const response = await fetch(
    `${config.API_URL}${endpoint}`,
    {
      method,
      headers: {
        "Content-Type": "application/json",

        ...(token
          ? {
              Authorization: `Bearer ${token}`,
            }
          : {}),
      },

      ...(body !== undefined
        ? { body: JSON.stringify(body) }
        : {}),

      signal: AbortSignal.timeout(30000),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}: ${
        data.message || data.error || endpoint
      }`
    );
  }

  return data as T;
}

export async function createEvalToken(
  profile: EvalProfile
): Promise<string> {
  const result = await apiRequest<{
    token: string;
  }>(
    "/api/eval/token",
    undefined,
    "POST",
    {
      diet: profile.diet,
      allergens: profile.allergens,
      city: profile.city,
      budget: profile.budget ?? 500,
    }
  );

  if (!result.token) {
    throw new Error(
      "Evaluation token was not returned."
    );
  }

  return result.token;
}

export async function getCommerceState(
  token: string
): Promise<CommerceState> {
  const [cartResponse, orderResponse] =
    await Promise.all([
      apiRequest<{ cart: CommerceCart }>(
        "/api/cart",
        token
      ),

      apiRequest<{ orders: CommerceOrder[] }>(
        "/api/orders",
        token
      ),
    ]);

  if (
    !cartResponse.cart ||
    !Array.isArray(cartResponse.cart.items) ||
    !Array.isArray(orderResponse.orders)
  ) {
    throw new Error(
      "Unexpected commerce API response."
    );
  }

  return {
    cart: cartResponse.cart,
    orders: orderResponse.orders,
  };
}