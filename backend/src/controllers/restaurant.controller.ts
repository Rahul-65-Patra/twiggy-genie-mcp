
import type {
  Request,
  Response,
  NextFunction
} from "express";

import {
  foodFiltersSchema,
  restaurantIdSchema
} from "../schemas/commerce.schema.js";

import {
  searchRestaurants,
  getRestaurantMenu
} from "../services/restaurant.service.js";

import { ApiError } from "../utils/ApiError.js";

function parseFilters(req: Request) {

  const query = {
    ...req.query
  };

  if (typeof query.allergens === "string") {

    query.allergens = query.allergens
      .split(",")
      .map(value => value.trim())
      .filter(Boolean);
  }

  return foodFiltersSchema.parse(query);
}

export async function searchRestaurantsController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    if (!req.userId) {
      throw new ApiError(401, "Unauthorized");
    }

    const filters = parseFilters(req);

    const result = await searchRestaurants(
      req.userId,
      filters
    );

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {

    next(error);
  }
}

export async function getMenuController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  try {

    if (!req.userId) {
      throw new ApiError(401, "Unauthorized");
    }

    const restaurantId =
      restaurantIdSchema.parse(
        req.params.restaurantId
      );

    const filters = parseFilters(req);

    const result = await getRestaurantMenu(
      req.userId,
      restaurantId,
      filters
    );

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {

    next(error);
  }
}
