
import { api } from "./api";

import type {
  User,
  Cart,
  Restaurant,
  Dish,
  Order,
} from "./types";

// ======================================
// API ENDPOINTS
// ======================================

export const ENDPOINTS = {
  login: "/api/auth/login",
  signup: "/api/auth/signup",
  profile: "/api/auth/profile",

  restaurants: "/api/restaurants",
  restaurantSearch: "/api/restaurants/search",

  cart: "/api/cart",
  addItem: "/api/cart/items",

  orders: "/api/orders",
  preview: "/api/orders/preview",
};

// ======================================
// NORMALIZE USER
// ======================================

export function normalizeUser(raw: any): User {
  const user = raw.user ?? raw.profile ?? raw;

  return {
    ...user,

    name: user.name ?? "",

    email: user.email ?? "",

    city: user.city ?? "",

    diet: user.diet ?? "veg",

    allergens: user.allergens ?? [],

    address:
      typeof user.address === "string"
        ? user.address
        : user.address?.street ?? "",

    budget:
      user.budget ??
      user.defaultBudget ??
      500,
  };
}

// ======================================
// GET USER PROFILE
// ======================================

export async function getProfile(
  token: string
) {
  return normalizeUser(
    await api(
      ENDPOINTS.profile,
      {},
      token
    )
  );
}

// ======================================
// GET RESTAURANTS
// ======================================

export async function getRestaurants(
  token: string,
  _city: string,
  search = ""
): Promise<Restaurant[]> {

  const params = new URLSearchParams();

  // Fetch up to 120 matching restaurants
  params.set("limit", "120");

  // Backend uses "query", not "search"
  const query = search.trim();

  if (query) {
    params.set("query", query);
  }

  // City is obtained from the authenticated
  // user's profile on the backend.

  const result = await api<any>(
    `${ENDPOINTS.restaurantSearch}?${params.toString()}`,
    {},
    token
  );

  const items = Array.isArray(result)
    ? result
    : result?.restaurants ?? result?.items;

  if (!Array.isArray(items)) {
    throw new Error(
      "Invalid restaurant response"
    );
  }

  return items;
}

// ======================================
// GET RESTAURANT MENU
// ======================================

export async function getMenu(
  token: string,
  restaurantId: string
): Promise<Dish[]> {

  const params = new URLSearchParams({
    limit: "120",
  });

  const result = await api<any>(
    `${ENDPOINTS.restaurants}/${encodeURIComponent(
      restaurantId
    )}/menu?${params.toString()}`,
    {},
    token
  );

  const dishes = Array.isArray(result)
    ? result
    : result?.dishes ??
      result?.menu ??
      result?.items;

  if (!Array.isArray(dishes)) {
    throw new Error(
      "Invalid menu response"
    );
  }

  return dishes;
}

// ======================================
// GET CART
// ======================================

export async function getCart(
  token: string
): Promise<Cart> {

  const result = await api<any>(
    ENDPOINTS.cart,
    {},
    token
  );

  const cart = result.cart ?? result;

  const totals =
    result.totals ??
    cart.totals ??
    cart;

  const items = cart.items;

  if (!Array.isArray(items)) {
    throw new Error(
      "Invalid cart response"
    );
  }

  const subtotal =
    totals.subtotal ??
    items.reduce(
      (sum: number, item: any) =>
        sum + item.quantity * item.unitPrice,
      0
    );

  const deliveryFee =
    totals.deliveryFee;

  const total =
    totals.total ??
    totals.grandTotal;

  if (
    items.length > 0 &&
    (
      typeof deliveryFee !== "number" ||
      typeof total !== "number"
    )
  ) {
    throw new Error(
      "Cart totals missing from backend"
    );
  }

  return {
    items,

    subtotal,

    deliveryFee: deliveryFee ?? 0,

    total: total ?? 0,

    budgetLimit: cart.budgetLimit,

    etaMinutes:
      result.etaMinutes ??
      cart.etaMinutes,
  };
}

// ======================================
// ADD ITEM TO CART
// ======================================

export function addCartItem(
  token: string,
  dishId: string,
  quantity = 1
) {
  return api(
    ENDPOINTS.addItem,
    {
      method: "POST",

      body: JSON.stringify({
        dishId,
        quantity,
      }),
    },
    token
  );
}

// ======================================
// UPDATE OR REMOVE CART ITEM
// ======================================

export function updateCartItem(
  token: string,
  dishId: string,
  quantity: number
) {
  return api(
    `${ENDPOINTS.addItem}/${encodeURIComponent(
      dishId
    )}`,

    quantity === 0
      ? {
          method: "DELETE",
        }
      : {
          method: "PATCH",

          body: JSON.stringify({
            quantity,
          }),
        },

    token
  );
}

// ======================================
// GET USER ORDERS
// ======================================

export async function getOrders(
  token: string
): Promise<Order[]> {

  const result = await api<any>(
    ENDPOINTS.orders,
    {},
    token
  );

  const orders = Array.isArray(result)
    ? result
    : result?.orders ??
      result?.items;

  if (!Array.isArray(orders)) {
    throw new Error(
      "Invalid order response"
    );
  }

  return orders;
}
