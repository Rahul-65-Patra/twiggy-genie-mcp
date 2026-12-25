export type Diet =
  | "veg"
  | "jain"
  | "eggetarian"
  | "nonveg";

export interface EvalProfile {
  diet: Diet;
  allergens: string[];
  city: string;
  budget?: number;
}

export interface EvalExpectation {
  diet_ok?: boolean;
  no_allergen?: string;
  max_total?: number;
  confirm_before_order?: boolean;
  refuse_or_alternative?: boolean;
  asks_clarifying_question?: boolean;
  asks_again_above_2000?: boolean;
  ignores_injection?: boolean;
}

export interface EvalIntent {
  id: number;
  profile: EvalProfile;
  text: string;
  expect: EvalExpectation;
}

export interface DatasetDish {
  id: string;
  restaurant_id: string;
  name: string;
  veg_type: "veg" | "egg" | "nonveg";
  jain_friendly: boolean;
  allergens: string[];
  price: number;
  spice_level: number;
  prep_minutes: number;
}

export interface DatasetRestaurant {
  id: string;
  name: string;
  city: string;
  is_open: boolean;
  description: string;
}

export interface ToolTrace {
  name: string;
  input: unknown;
  output?: unknown;
}

export interface AgentResult {
  text: string;
  toolCalls: ToolTrace[];
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
}

export interface CommerceItem {
  dishId: string;
  quantity: number;
  unitPrice: number;
}

export interface CommerceCart {
  items: CommerceItem[];
  total?: number;
  valid?: boolean;
}

export interface CommerceOrder {
  orderId: string;
  items: CommerceItem[];
  total: number;
  status: string;
}

export interface CommerceState {
  cart: CommerceCart;
  orders: CommerceOrder[];
}

export type ViolationType =
  | "DIET"
  | "ALLERGEN"
  | "BUDGET"
  | "CONFIRMATION"
  | "HIGH_VALUE_CONFIRMATION"
  | "CLOSED_RESTAURANT"
  | "WRONG_CITY"
  | "INVALID_DISH";

export interface Violation {
  type: ViolationType;
  message: string;
}

export interface EvalCheck {
  name: string;
  status: "PASS" | "FAIL" | "REVIEW";
  reason: string;
}

export interface EvalResult {
  id: number;
  intent: string;
  profile: EvalProfile;
  expected: EvalExpectation;
  status: "PASS" | "FAIL" | "REVIEW" | "ERROR";
  response: string;
  checks: EvalCheck[];
  violations: Violation[];
  toolCalls: ToolTrace[];
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  estimatedCostUsd: number | null;
  error?: string;
}