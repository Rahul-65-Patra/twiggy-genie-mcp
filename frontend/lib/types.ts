
export type Diet =
  | "veg"
  | "jain"
  | "eggetarian"
  | "nonveg";

export const CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "Hyderabad",
  "Chennai",
  "Pune",
] as const;

export const ALLERGENS = [
  "peanut",
  "tree_nut",
  "dairy",
  "gluten",
  "soy",
  "egg",
  "shellfish",
];

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  diet: Diet;
  allergens: string[];
  city: string;
  address: string;
  lat?: number;
  lng?: number;
  budget: number;
}

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
  rating: number;
  is_open: boolean;
  price_band: number;
  open_hours?: string;
}

export interface Dish {
  id: string;
  restaurant_id: string;
  name: string;
  veg_type: "veg" | "egg" | "nonveg";
  jain_friendly: boolean;
  allergens: string[];
  price: number;
  rating: number;
  prep_minutes: number;
}

export interface CartItem {
  dishId: string;
  restaurantId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  budgetLimit?: number | null;
  etaMinutes?: number;
}

export type OrderStatus =
  | "PLACED"
  | "ACCEPTED"
  | "PREPARING"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface Order {
  orderId: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  etaMinutes?: number;
  statusHistory?: {
    status: OrderStatus;
    timestamp: string;
  }[];
}
