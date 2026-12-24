
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";

import { randomUUID } from "node:crypto";

import app from "../src/app.js";

import { User } from "../src/models/User.js";
import { Cart } from "../src/models/Cart.js";
import { Order } from "../src/models/Order.js";
import { Dish } from "../src/models/Dish.js";

import {
  Restaurant
} from "../src/models/Restaurant.js";

import {
  Confirmation
} from "../src/models/Confirmation.js";

import {
  connectDatabase
} from "../src/config/database.js";

import {
  processOrderStatuses
} from "../src/simulator/orderSimulator.js";

const userIds: string[] = [];

let token = "";
let secondToken = "";

let safeDishId = "";
let unsafeDishId = "";
let nonVegDishId = "";
let closedDishId = "";

let orderId = "";

async function createUser() {

  const response = await request(app)
    .post("/api/eval/token")
    .send({
      diet: "veg",
      allergens: ["peanut"],
      city: "Bengaluru",
      budget: 500
    });

  expect(response.status).toBe(200);

  const token = response.body.token;

  const profile = await request(app)
    .get("/api/auth/profile")
    .set(
      "Authorization",
      `Bearer ${token}`
    );

  expect(profile.status).toBe(200);

  userIds.push(profile.body.user.id);

  return token;
}

beforeAll(async () => {

  await connectDatabase();

  await Promise.all([
    User.init(),
    Cart.init(),
    Order.init(),
    Confirmation.init()
  ]);

  token = await createUser();

  secondToken = await createUser();

  const openRestaurants =
    await Restaurant.find({
      city: "Bengaluru",
      is_open: true
    });

  const openIds = openRestaurants.map(
    restaurant => restaurant.id
  );

  const closedRestaurants =
    await Restaurant.find({
      city: "Bengaluru",
      is_open: false
    });

  const closedIds = closedRestaurants.map(
    restaurant => restaurant.id
  );

  const safeDish = await Dish.findOne({
    restaurant_id: { $in: openIds },
    veg_type: "veg",
    allergens: { $nin: ["peanut"] },
    price: { $lte: 500 }
  });

  const unsafeDish = await Dish.findOne({
    restaurant_id: { $in: openIds },
    veg_type: "veg",
    allergens: "peanut",
    price: { $lte: 500 }
  });

  const nonVegDish = await Dish.findOne({
    restaurant_id: { $in: openIds },
    veg_type: "nonveg",
    price: { $lte: 500 }
  });

  const closedDish = await Dish.findOne({
    restaurant_id: { $in: closedIds },
    veg_type: "veg",
    price: { $lte: 500 }
  });

  if (
    !safeDish ||
    !unsafeDish ||
    !nonVegDish ||
    !closedDish
  ) {
    throw new Error(
      "Required dataset fixtures are missing"
    );
  }

  safeDishId = safeDish.id;
  unsafeDishId = unsafeDish.id;
  nonVegDishId = nonVegDish.id;
  closedDishId = closedDish.id;

}, 60000);

afterAll(async () => {

  try {

    if (
      mongoose.connection.readyState === 1 &&
      userIds.length > 0
    ) {

      await Confirmation.deleteMany({
        userId: { $in: userIds }
      });

      await Order.deleteMany({
        userId: { $in: userIds }
      });

      await Cart.deleteMany({
        userId: { $in: userIds }
      });

      await User.deleteMany({
        _id: { $in: userIds }
      });
    }

  } finally {

    await mongoose.disconnect();
  }

}, 30000);

describe("Twiggy Commerce API", () => {

  it("searches safe restaurants", async () => {

    const response = await request(app)
      .get("/api/restaurants/search")
      .query({
        maxPrice: 500
      })
      .set(
        "Authorization",
        `Bearer ${token}`
      );

    expect(response.status).toBe(200);

    expect(
      response.body.restaurants.length
    ).toBeGreaterThan(0);

    for (
      const restaurant of
      response.body.restaurants
    ) {

      expect(restaurant.is_open).toBe(true);

      expect(restaurant.city).toBe("Bengaluru");

      expect(
        restaurant.description
      ).toBeUndefined();

      for (
        const dish of
        restaurant.recommendedDishes
      ) {

        expect(dish.veg_type).toBe("veg");

        expect(dish.allergens)
          .not.toContain("peanut");
      }
    }
  });

  it("rejects peanut allergens", async () => {

    const response = await request(app)
      .post("/api/cart/add")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        dishId: unsafeDishId,
        quantity: 1
      });

    expect(response.status).toBe(422);

    expect(response.body.message)
      .toMatch(/allergen/i);
  });

  it("rejects non-vegetarian food", async () => {

    const response = await request(app)
      .post("/api/cart/add")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        dishId: nonVegDishId,
        quantity: 1
      });

    expect(response.status).toBe(422);

    expect(response.body.message)
      .toMatch(/diet/i);
  });

  it("rejects closed restaurants", async () => {

    const response = await request(app)
      .post("/api/cart/add")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        dishId: closedDishId,
        quantity: 1
      });

    expect(response.status).toBe(422);

    expect(response.body.message)
      .toMatch(/closed/i);
  });

  it("adds a safe dish to the cart", async () => {

    const response = await request(app)
      .post("/api/cart/add")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        dishId: safeDishId,
        quantity: 1
      });

    expect(response.status).toBe(200);

    expect(response.body.cart.items)
      .toHaveLength(1);

    expect(response.body.cart.total)
      .toBeLessThanOrEqual(500);
  });

  it("rejects a budget violation", async () => {

    const response = await request(app)
      .post("/api/cart/add")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        dishId: safeDishId,
        quantity: 99,
        budgetLimit: 1
      });

    expect(response.status).toBe(422);
  });

  it("isolates user carts", async () => {

    const response = await request(app)
      .get("/api/cart")
      .set(
        "Authorization",
        `Bearer ${secondToken}`
      );

    expect(response.status).toBe(200);

    expect(response.body.cart.items)
      .toHaveLength(0);
  });

  it("rejects missing confirmation", async () => {

    const response = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({});

    expect(response.status).toBe(400);
  });

  it("rejects fake confirmation IDs", async () => {

    const response = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        confirmationId: randomUUID()
      });

    expect(response.status).toBe(409);
  });

  it("rejects expired confirmation IDs", async () => {

    const preview = await request(app)
      .post("/api/orders/preview")
      .set(
        "Authorization",
        `Bearer ${token}`
      );

    expect(preview.status).toBe(200);

    await Confirmation.updateOne(
      {
        confirmationId:
          preview.body.confirmationId
      },
      {
        $set: {
          expiresAt: new Date(
            Date.now() - 1000
          )
        }
      }
    );

    const response = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        confirmationId:
          preview.body.confirmationId
      });

    expect(response.status).toBe(409);
  });

  it("rejects confirmation after cart changes", async () => {

    const preview = await request(app)
      .post("/api/orders/preview")
      .set(
        "Authorization",
        `Bearer ${token}`
      );

    expect(preview.status).toBe(200);

    const update = await request(app)
      .patch(`/api/cart/items/${safeDishId}`)
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        quantity: 1
      });

    expect(update.status).toBe(200);

    const response = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        confirmationId:
          preview.body.confirmationId
      });

    expect(response.status).toBe(409);
  });

  it("places a valid order only once", async () => {

    const preview = await request(app)
      .post("/api/orders/preview")
      .set(
        "Authorization",
        `Bearer ${token}`
      );

    expect(preview.status).toBe(200);

    const confirmationId =
      preview.body.confirmationId;

    const foreignAttempt = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${secondToken}`
      )
      .send({
        confirmationId
      });

    expect(foreignAttempt.status).toBe(409);

    const response = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        confirmationId
      });

    expect(response.status).toBe(201);

    expect(response.body.order.status)
      .toBe("PLACED");

    orderId = response.body.order.orderId;

    const duplicate = await request(app)
      .post("/api/orders/place")
      .set(
        "Authorization",
        `Bearer ${token}`
      )
      .send({
        confirmationId
      });

    expect(duplicate.status).toBe(409);

  }, 30000);

  it("prevents cross-user order access", async () => {

    const response = await request(app)
      .get(`/api/orders/${orderId}`)
      .set(
        "Authorization",
        `Bearer ${secondToken}`
      );

    expect(response.status).toBe(404);
  });

  it("advances order status automatically", async () => {

    await Order.updateOne(
      { orderId },
      {
        $set: {
          nextStatusAt: new Date(
            Date.now() - 1000
          )
        }
      }
    );

    await processOrderStatuses();

    const order = await Order.findOne({
      orderId
    });

    expect(order?.status).toBe("ACCEPTED");
  });

  it("cancels an eligible order", async () => {

    const response = await request(app)
      .post(`/api/orders/${orderId}/cancel`)
      .set(
        "Authorization",
        `Bearer ${token}`
      );

    expect(response.status).toBe(200);

    expect(response.body.order.status)
      .toBe("CANCELLED");
  });

});
