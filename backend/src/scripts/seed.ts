
import fs from "node:fs/promises";
import path from "node:path";
import mongoose from "mongoose";

import { connectDatabase } from "../config/database.js";
import { Restaurant } from "../models/Restaurant.js";
import { Dish } from "../models/Dish.js";

async function seedDatabase() {
  try {
    await connectDatabase();

    const datasetPath = path.resolve(
      process.cwd(),
      "../dataset"
    );

    const restaurantFile = path.join(
      datasetPath,
      "restaurants.json"
    );

    const dishFile = path.join(
      datasetPath,
      "dishes.json"
    );

    const restaurants = JSON.parse(
      await fs.readFile(restaurantFile, "utf-8")
    );

    const dishes = JSON.parse(
      await fs.readFile(dishFile, "utf-8")
    );

    if (
      !Array.isArray(restaurants) ||
      !Array.isArray(dishes)
    ) {
      throw new Error("Invalid dataset format");
    }

    if (
      restaurants.length !== 120 ||
      dishes.length !== 3000
    ) {
      throw new Error("Unexpected dataset size");
    }

    const restaurantIds = new Set(
      restaurants.map(item => item.id)
    );

    const dishIds = new Set(
      dishes.map(item => item.id)
    );

    if (
      restaurantIds.size !== restaurants.length ||
      dishIds.size !== dishes.length
    ) {
      throw new Error("Duplicate dataset IDs");
    }

    console.log("Validating restaurant data...");

    for (const item of restaurants) {
      await new Restaurant(item).validate();
    }

    console.log("Validating dish data...");

    for (const item of dishes) {
      if (!restaurantIds.has(item.restaurant_id)) {
        throw new Error(
          `Invalid restaurant for dish ${item.id}`
        );
      }

      await new Dish(item).validate();
    }

    console.log("Seeding restaurants...");

    await Restaurant.bulkWrite(
      restaurants.map(item => ({
        updateOne: {
          filter: { id: item.id },
          update: { $set: item },
          upsert: true
        }
      }))
    );

    console.log("Seeding dishes...");

    await Dish.bulkWrite(
      dishes.map(item => ({
        updateOne: {
          filter: { id: item.id },
          update: { $set: item },
          upsert: true
        }
      }))
    );

    const restaurantCount =
      await Restaurant.countDocuments();

    const dishCount =
      await Dish.countDocuments();

    console.log("------------------------------");
    console.log("Dataset seeded successfully");
    console.log(`Restaurants: ${restaurantCount}`);
    console.log(`Dishes: ${dishCount}`);
    console.log("------------------------------");

  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
