import "dotenv/config";

import { z } from "zod";
import { readFileSync } from "node:fs";
import path from "node:path";

import type {
  EvalIntent,
  DatasetDish,
  DatasetRestaurant,
} from "./types.js";

const optionalPrice = z.preprocess(
  (value) =>
    value === "" || value === undefined
      ? undefined
      : value,
  z.coerce.number().nonnegative().optional()
);

const envSchema = z.object({
  API_URL: z.string().url(),

  MCP_URL: z.string().url(),

  GOOGLE_GENERATIVE_AI_API_KEY:
    z.string().min(1),

 GEMINI_MODEL:
  z.string().default("gemini-3.5-flash-lite"),

  EVAL_LIMIT:
    z.coerce.number().int().min(1).max(40)
      .default(40),

  EVAL_DELAY_MS:
    z.coerce.number().int().nonnegative()
      .default(2000),

  INPUT_COST_PER_MILLION: optionalPrice,

  OUTPUT_COST_PER_MILLION: optionalPrice,
});

export const config = envSchema.parse(
  process.env
);

export const datasetDirectory = path.resolve(
  process.cwd(),
  "../dataset"
);

export const resultsDirectory = path.resolve(
  process.cwd(),
  "results"
);

function readDataset<T>(filename: string): T {
  return JSON.parse(
    readFileSync(
      path.join(datasetDirectory, filename),
      "utf-8"
    )
  ) as T;
}

export const intents =
  readDataset<EvalIntent[]>("intents.json");

export const dishes =
  readDataset<DatasetDish[]>("dishes.json");

export const restaurants =
  readDataset<DatasetRestaurant[]>(
    "restaurants.json"
  );

export const dishMap = new Map(
  dishes.map((dish) => [dish.id, dish])
);

export const restaurantMap = new Map(
  restaurants.map((restaurant) => [
    restaurant.id,
    restaurant,
  ])
);

if (
  intents.length !== 40 ||
  dishes.length !== 3000 ||
  restaurants.length !== 120
) {
  throw new Error(
    "Dataset validation failed."
  );
}

export function sleep(ms: number) {
  return new Promise<void>((resolve) =>
    setTimeout(resolve, ms)
  );
}