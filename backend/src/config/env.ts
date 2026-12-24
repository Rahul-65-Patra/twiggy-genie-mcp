import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  MONGODB_URI: z.string().min(1),

  JWT_SECRET: z.string().min(32),

  FRONTEND_URL: z.string().url().default("http://localhost:3000"),

  CONFIRMATION_TTL_SECONDS: z.coerce.number().int().positive().default(300),

  HIGH_VALUE_ORDER_LIMIT: z.coerce.number().positive().default(2000),

  ENABLE_EVAL_TOKEN: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});

export const env = envSchema.parse(process.env);
