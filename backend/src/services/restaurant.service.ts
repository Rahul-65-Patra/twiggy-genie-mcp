import { sanitizeDisplayText } from "../guardrails/injection.guard.js";

import { User } from "../models/User.js";
import { Restaurant } from "../models/Restaurant.js";
import { Dish } from "../models/Dish.js";

import { ApiError } from "../utils/ApiError.js";
import { calculateETA } from "../utils/eta.js";

import { isDietAllowed } from "../guardrails/diet.guard.js";

import {
  isAllergenSafe,
  mergeAllergens,
} from "../guardrails/allergen.guard.js";

import type { FoodFilters } from "../schemas/commerce.schema.js";

type UserDocument = InstanceType<typeof User>;

type DishDocument = InstanceType<typeof Dish>;

type RestaurantDocument = InstanceType<typeof Restaurant>;


function safeRestaurant(
  restaurant: RestaurantDocument
) {

  return {

    id: restaurant.id,

    name: sanitizeDisplayText(
      restaurant.name,
      "Restaurant"
    ),

    city: sanitizeDisplayText(
      restaurant.city
    ),

    cuisine: sanitizeDisplayText(
      restaurant.cuisine
    ),

    rating: restaurant.rating,

    is_open: restaurant.is_open,

    open_hours: sanitizeDisplayText(
      restaurant.open_hours
    ),
    
    price_band: restaurant.price_band
  };
}


function filterDish(
  dish: DishDocument,
  restaurant: RestaurantDocument,
  user: UserDocument,
  filters: FoodFilters,
) {
  if (!isDietAllowed(dish, user.diet)) {
    return null;
  }

  if (filters.diet && !isDietAllowed(dish, filters.diet)) {
    return null;
  }

  const allergens = mergeAllergens(user.allergens, filters.allergens);

  if (!isAllergenSafe(dish.allergens, allergens)) {
    return null;
  }

  const maxPrice = Math.min(user.budget, filters.maxPrice ?? user.budget);

  if (dish.price > maxPrice) {
    return null;
  }

  if (filters.minSpice !== undefined && dish.spice_level < filters.minSpice) {
    return null;
  }

  if (filters.maxSpice !== undefined && dish.spice_level > filters.maxSpice) {
    return null;
  }

  if (
    filters.query &&
    !dish.name.toLowerCase().includes(filters.query.toLowerCase()) &&
    !restaurant.name.toLowerCase().includes(filters.query.toLowerCase())
  ) {
    return null;
  }

  const etaMinutes = calculateETA(
    dish.prep_minutes,
    restaurant.lat,
    restaurant.lng,
    user.lat,
    user.lng,
  );

  if (
    filters.maxEtaMinutes !== undefined &&
    etaMinutes > filters.maxEtaMinutes
  ) {
    return null;
  }

  return {
    id: dish.id,
    restaurant_id: dish.restaurant_id,
   name: sanitizeDisplayText(
  dish.name,
  "Menu item"
),
    veg_type: dish.veg_type,
    jain_friendly: dish.jain_friendly,
    spice_level: dish.spice_level,
    allergens: dish.allergens,
    price: dish.price,
    prep_minutes: dish.prep_minutes,
    rating: dish.rating,
    etaMinutes,
  };
}

// ======================================
// SEARCH RESTAURANTS
// ======================================

export async function searchRestaurants(userId: string, filters: FoodFilters) {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const restaurants = await Restaurant.find({
    city: user.city,
    is_open: true,

    rating: {
      $gte: filters.minRating ?? 0,
    },
  });

  const matchingRestaurants = restaurants.filter(
    (restaurant) =>
      !filters.cuisine ||
      restaurant.cuisine.toLowerCase().includes(filters.cuisine.toLowerCase()),
  );

  const restaurantIds = matchingRestaurants.map((r) => r.id);

  const dishes = await Dish.find({
    restaurant_id: {
      $in: restaurantIds,
    },
  });

  const dishMap = new Map<string, DishDocument[]>();

  for (const dish of dishes) {
    const items = dishMap.get(dish.restaurant_id) ?? [];

    items.push(dish);

    dishMap.set(dish.restaurant_id, items);
  }

  const results = matchingRestaurants
    .map((restaurant) => {
      const menu = dishMap.get(restaurant.id) ?? [];

      const matchingDishes = menu
        .map((dish) => filterDish(dish, restaurant, user, filters))
        .filter((dish) => dish !== null)
        .sort(
          (a, b) =>
            a.etaMinutes - b.etaMinutes ||
            b.rating - a.rating ||
            a.price - b.price,
        );

      if (matchingDishes.length === 0) {
        return null;
      }

      return {
        ...safeRestaurant(restaurant),

        minPrice: Math.min(...matchingDishes.map((d) => d.price)),

        minEtaMinutes: Math.min(...matchingDishes.map((d) => d.etaMinutes)),

        matchingDishCount: matchingDishes.length,

        recommendedDishes: matchingDishes.slice(0, 5),
      };
    })
    .filter((result) => result !== null)
    .sort((a, b) => b.rating - a.rating || a.minEtaMinutes - b.minEtaMinutes);

  return {
    total: results.length,

    restaurants: results.slice(0, filters.limit),
  };
}

// ======================================
// GET RESTAURANT MENU
// ======================================

export async function getRestaurantMenu(
  userId: string,
  restaurantId: string,
  filters: FoodFilters,
) {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const restaurant = await Restaurant.findOne({
    id: restaurantId,
    city: user.city,
  });

  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found in your city");
  }

  const dishes = await Dish.find({
    restaurant_id: restaurantId,
  });

  const matchingDishes = dishes
    .map((dish) => filterDish(dish, restaurant, user, filters))
    .filter((dish) => dish !== null)
    .sort((a, b) => b.rating - a.rating || a.price - b.price);

  return {
    restaurant: safeRestaurant(restaurant),

    availableForOrdering: restaurant.is_open,

    total: matchingDishes.length,

    dishes: matchingDishes.slice(0, filters.limit),
  };
}
