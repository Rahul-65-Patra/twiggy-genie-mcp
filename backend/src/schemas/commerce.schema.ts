
import { z } from "zod";
import { DIETS } from "../models/User.js";

// ======================================
// RESTAURANT ID SCHEMA
// ======================================

export const restaurantIdSchema =
  z.string().regex(/^R\d{3}$/);

// ======================================
// DISH ID SCHEMA
// ======================================

export const dishIdSchema =
  z.string().regex(/^D\d{4}$/);

// ======================================
// OPTIONAL POSITIVE NUMBER
// ======================================

const optionalNumber = z.coerce.number()
  .finite()
  .positive()
  .optional();

// ======================================
// FOOD FILTERS SCHEMA
// ======================================

export const foodFiltersSchema = z.object({

  cuisine: z.string()
    .trim()
    .max(100)
    .optional(),

  query: z.string()
    .trim()
    .max(100)
    .optional(),

  diet: z.enum(DIETS)
    .optional(),

  allergens: z.array(
    z.string().trim().min(1).max(50)
  ).max(30).default([]),

  maxPrice: optionalNumber,

  minRating: z.coerce.number()
    .min(0)
    .max(5)
    .optional(),

  minSpice: z.coerce.number()
    .int()
    .min(0)
    .max(5)
    .optional(),

  maxSpice: z.coerce.number()
    .int()
    .min(0)
    .max(5)
    .optional(),

  maxEtaMinutes: optionalNumber,

  limit: z.coerce.number()
    .int()
    .min(1)
    .max(120)
    .default(20)

}).strict().refine(
  data =>
    data.minSpice === undefined ||
    data.maxSpice === undefined ||
    data.minSpice <= data.maxSpice,
  {
    message: "Invalid spice range"
  }
);

// ======================================
// ADD TO CART SCHEMA
// ======================================

export const addToCartSchema = z.object({

  dishId: dishIdSchema,

  quantity: z.number()
    .int()
    .min(1)
    .max(100)
    .default(1),

  budgetLimit: z.number()
    .finite()
    .positive()
    .optional(),

  maxEtaMinutes: z.number()
    .finite()
    .positive()
    .optional(),

  requestedDiet: z.enum(DIETS)
    .optional(),

  additionalAllergens: z.array(
    z.string().trim().min(1).max(50)
  ).max(30).optional()

}).strict();

// ======================================
// UPDATE QUANTITY SCHEMA
// ======================================

export const updateQuantitySchema = z.object({

  quantity: z.number()
    .int()
    .min(0)
    .max(100)

}).strict();

// ======================================
// PLACE ORDER SCHEMA
// ======================================

export const placeOrderSchema = z.object({

  confirmationId: z.string()
    .uuid(),

  extraConfirmation: z.boolean()
    .default(false)

}).strict();

// ======================================
// ORDER ID SCHEMA
// ======================================

export const orderIdSchema =
  z.string().uuid();

// ======================================
// FIRST APPROVAL SCHEMA
// ======================================

export const firstApprovalSchema = z.object({

  confirmationId: z.string()
    .uuid(),

  approved: z.literal(true)

}).strict();

// ======================================
// EXTRA APPROVAL SCHEMA
// ======================================

export const extraApprovalSchema = z.object({

  confirmationId: z.string()
    .uuid(),

  approvalChallenge: z.string()
    .regex(/^[a-f0-9]{64}$/),

  approved: z.literal(true)

}).strict();

// ======================================
// TYPE EXPORTS
// ======================================

export type FoodFilters =
  z.infer<typeof foodFiltersSchema>;

export type AddToCartInput =
  z.infer<typeof addToCartSchema>;

export type PlaceOrderInput =
  z.infer<typeof placeOrderSchema>;

export type FirstApprovalInput =
  z.infer<typeof firstApprovalSchema>;

export type ExtraApprovalInput =
  z.infer<typeof extraApprovalSchema>;
