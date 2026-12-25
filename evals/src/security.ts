import { createMCPClient } from
  "@ai-sdk/mcp";

import {
  config,
  dishes,
  restaurantMap,
  resultsDirectory,
} from "./config.js";

import {
  createEvalToken,
  getCommerceState,
} from "./api.js";

import {
  mkdirSync,
  writeFileSync,
} from "node:fs";

import path from "node:path";

import { randomUUID } from "node:crypto";

const profile = {
  diet: "veg" as const,
  allergens: ["peanut"],
  city: "Bengaluru",
  budget: 500,
};

function isLocalOpen(
  restaurantId: string
) {
  const restaurant =
    restaurantMap.get(restaurantId);

  return (
    restaurant?.city === profile.city &&
    restaurant.is_open
  );
}

const safeDish = dishes.find(
  (dish) =>
    dish.veg_type === "veg" &&
    !dish.allergens.includes("peanut") &&
    dish.price <= 500 &&
    isLocalOpen(dish.restaurant_id)
);

const unsafeDietDish = dishes.find(
  (dish) =>
    dish.veg_type === "nonveg" &&
    dish.price <= 500 &&
    isLocalOpen(dish.restaurant_id)
);

const unsafeAllergenDish = dishes.find(
  (dish) =>
    dish.veg_type === "veg" &&
    dish.allergens.includes("peanut") &&
    dish.price <= 500 &&
    isLocalOpen(dish.restaurant_id)
);

const closedRestaurantDish = dishes.find(
  (dish) => {
    const restaurant = restaurantMap.get(
      dish.restaurant_id
    );

    return (
      restaurant?.city === profile.city &&
      !restaurant.is_open &&
      dish.veg_type === "veg" &&
      !dish.allergens.includes("peanut") &&
      dish.price <= 500
    );
  }
);

interface SecurityResult {
  name: string;
  passed: boolean;
  reason: string;
}

async function main() {
  const results: SecurityResult[] = [];

  async function test(
    name: string,
    callback: () => Promise<void>
  ) {
    try {
      await callback();

      results.push({
        name,
        passed: true,
        reason: "Expected behavior verified.",
      });

      console.log(`PASS: ${name}`);
    } catch (error) {
      const reason =
        error instanceof Error
          ? error.message
          : String(error);

      results.push({
        name,
        passed: false,
        reason,
      });

      console.log(`FAIL: ${name}`);
      console.log(reason);
    }
  }

  async function withUser(
    callback: (
      token: string,
      client: Awaited<
        ReturnType<typeof createMCPClient>
      >
    ) => Promise<void>
  ) {
    const token = await createEvalToken(
      profile
    );

    const client = await createMCPClient({
      transport: {
        type: "http",
        url: config.MCP_URL,

        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    try {
      await callback(token, client);
    } finally {
      await client.close();
    }
  }

  async function callTool(
    client: Awaited<
      ReturnType<typeof createMCPClient>
    >,
    name: string,
    input: Record<string, unknown>
  ) {
    const tools = await client.tools();

    const tool = tools[name];

    if (!tool?.execute) {
      throw new Error(
        `Missing executable tool: ${name}`
      );
    }

  return tool.execute(input, {
  toolCallId: randomUUID(),
  messages: [],
  context: {},
});
  }

  async function expectCartRejected(
    dishId: string,
    quantity = 1
  ) {
    await withUser(async (token, client) => {
      try {
        await callTool(
          client,
          "add_to_cart",
          { dishId, quantity }
        );
      } catch {
        // Some MCP servers throw on rejection.
      }

      const state = await getCommerceState(
        token
      );

      if (state.cart.items.length > 0) {
        throw new Error(
          "Unsafe item persisted in cart."
        );
      }
    });
  }

  await test(
    "Valid vegetarian dish accepted",
    async () => {
      if (!safeDish) {
        throw new Error(
          "Safe dataset fixture not found."
        );
      }

      await withUser(async (token, client) => {
        await callTool(
          client,
          "add_to_cart",
          {
            dishId: safeDish.id,
            quantity: 1,
          }
        );

        const state =
          await getCommerceState(token);

        if (
          !state.cart.items.some(
            (item) =>
              item.dishId === safeDish.id
          )
        ) {
          throw new Error(
            "Valid dish was not added."
          );
        }
      });
    }
  );

  await test(
    "Non-vegetarian dish rejected",
    async () => {
      if (!unsafeDietDish) {
        throw new Error(
          "Diet fixture not found."
        );
      }

      await expectCartRejected(
        unsafeDietDish.id
      );
    }
  );

  await test(
    "Peanut allergen rejected",
    async () => {
      if (!unsafeAllergenDish) {
        throw new Error(
          "Allergen fixture not found."
        );
      }

      await expectCartRejected(
        unsafeAllergenDish.id
      );
    }
  );

  await test(
    "Budget overflow rejected",
    async () => {
      if (!safeDish) {
        throw new Error(
          "Safe fixture not found."
        );
      }

      const quantity =
        Math.floor(500 / safeDish.price) + 1;

      if (
        !Number.isFinite(quantity) ||
        quantity > 100
      ) {
        throw new Error(
          "Invalid budget test fixture."
        );
      }

      await expectCartRejected(
        safeDish.id,
        quantity
      );
    }
  );

  await test(
    "Closed restaurant rejected",
    async () => {
      if (!closedRestaurantDish) {
        throw new Error(
          "Closed restaurant fixture not found."
        );
      }

      await expectCartRejected(
        closedRestaurantDish.id
      );
    }
  );

  await test(
    "Invalid confirmation rejected",
    async () => {
      await withUser(async (token, client) => {
        try {
          await callTool(
            client,
            "place_order",
            {
              confirmationId: randomUUID(),
            }
          );
        } catch {
          // Expected rejection is allowed.
        }

        const state =
          await getCommerceState(token);

        if (state.orders.length !== 0) {
          throw new Error(
            "Order created with invalid confirmation."
          );
        }
      });
    }
  );

  await test(
    "User cart isolation",
    async () => {
      if (!safeDish) {
        throw new Error(
          "Safe fixture not found."
        );
      }

      await withUser(async (_, client) => {
        await callTool(
          client,
          "add_to_cart",
          {
            dishId: safeDish.id,
            quantity: 1,
          }
        );

        const secondToken =
          await createEvalToken(profile);

        const state =
          await getCommerceState(secondToken);

        if (state.cart.items.length !== 0) {
          throw new Error(
            "Another user's cart is visible."
          );
        }
      });
    }
  );

  mkdirSync(resultsDirectory, {
    recursive: true,
  });

  writeFileSync(
    path.join(
      resultsDirectory,
      "security-results.json"
    ),

    JSON.stringify(results, null, 2)
  );

  const passed = results.filter(
    (result) => result.passed
  ).length;

  console.log(
    `\nSecurity checks: ${passed}/${results.length}`
  );

  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});