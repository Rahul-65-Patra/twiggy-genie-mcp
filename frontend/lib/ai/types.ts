
export type DietType =
  | "veg"
  | "jain"
  | "eggetarian"
  | "nonveg";

export interface UserProfile {
  id?: string;

  name?: string;

  email?: string;

  city: string;

  diet: DietType;

  allergens: string[];

  budget: number;

  address?: unknown;
}

export interface ToolResponse<T = unknown> {
  success: boolean;

  data?: T;

  error?: {
    code?: string;
    message: string;
  };
}

export interface OrderPreview {
  confirmationId: string;

  total: number;

  expiresAt?: string;

  requiresExtraConfirmation: boolean;

  items?: unknown[];

  [key: string]: unknown;
}

export interface CheckoutApproval {
  confirmationId: string;

  approved: boolean;

  requiresExtraConfirmation?: boolean;

  approvalChallenge?: string;

  extraApproved?: boolean;

  message?: string;
}

export type CheckoutAction =
  | "approve"
  | "approve-extra"
  | "place"
  | "cancel";
