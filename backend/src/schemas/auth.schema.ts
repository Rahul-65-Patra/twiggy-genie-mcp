
import { z } from "zod";
import { CITIES, DIETS } from "../models/User.js";

const citySchema = z.string()
  .trim()
  .transform(value => {
    return CITIES.find(
      city => city.toLowerCase() === value.toLowerCase()
    ) ?? value;
  })
  .pipe(z.enum(CITIES));

const dietSchema = z.enum(DIETS);

const allergensSchema = z.array(
  z.string()
    .trim()
    .min(1)
    .max(50)
    .transform(value => value.toLowerCase())
)
.max(30)
.transform(values => [...new Set(values)]);

const budgetSchema = z.number()
  .finite()
  .positive()
  .max(100000);

const latitudeSchema = z.number()
  .finite()
  .min(-90)
  .max(90);

const longitudeSchema = z.number()
  .finite()
  .min(-180)
  .max(180);

const passwordSchema = z.string()
  .min(8, "Password must contain at least 8 characters")
  .refine(
    value => Buffer.byteLength(value, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  );

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),

  email: z.string()
    .trim()
    .email()
    .max(254)
    .transform(value => value.toLowerCase()),

  password: passwordSchema,

  diet: dietSchema.default("veg"),

  allergens: allergensSchema.default([]),

  city: citySchema,

  address: z.string()
    .trim()
    .min(5)
    .max(500),

  budget: budgetSchema.default(500),

  lat: latitudeSchema.optional(),

  lng: longitudeSchema.optional()

}).strict().refine(
  data => (data.lat === undefined) === (data.lng === undefined),
  {
    message: "Latitude and longitude must be provided together"
  }
);

export const loginSchema = z.object({
  email: z.string()
    .trim()
    .email()
    .transform(value => value.toLowerCase()),

  password: z.string().min(1).max(1000)

}).strict();

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),

  diet: dietSchema.optional(),

  allergens: allergensSchema.optional(),

  city: citySchema.optional(),

  address: z.string()
    .trim()
    .min(5)
    .max(500)
    .optional(),

  budget: budgetSchema.optional(),

  lat: latitudeSchema.optional(),

  lng: longitudeSchema.optional()

}).strict()
.refine(
  data => Object.keys(data).length > 0,
  {
    message: "At least one profile field is required"
  }
)
.refine(
  data => (data.lat === undefined) === (data.lng === undefined),
  {
    message: "Latitude and longitude must be provided together"
  }
);

export const evalTokenSchema = z.object({
  diet: dietSchema,

  allergens: allergensSchema,

  city: citySchema,

  budget: budgetSchema.default(500)

}).strict();

export type SignupInput = z.infer<typeof signupSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export type UpdateProfileInput =
  z.infer<typeof updateProfileSchema>;

export type EvalTokenInput =
  z.infer<typeof evalTokenSchema>;
