import { z } from "zod";

export const groupIdSchema =
  z.string().uuid();

export const createGroupSchema =
  z.object({
    title: z.string()
      .trim()
      .min(3)
      .max(80),

    budget: z.number()
      .positive()
      .max(100000)
  }).strict();

export const groupItemSchema =
  z.object({
    dishId: z.string()
      .regex(/^D\d{4}$/),

    quantity: z.number()
      .int()
      .min(0)
      .max(20)
  }).strict();

export type CreateGroupInput =
  z.infer<typeof createGroupSchema>;

export type GroupItemInput =
  z.infer<typeof groupItemSchema>;