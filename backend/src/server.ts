
import mongoose from "mongoose";

import app from "./app.js";

import { env } from "./config/env.js";

import {
  connectDatabase
} from "./config/database.js";

import { User } from "./models/User.js";
import { Cart } from "./models/Cart.js";
import { Order } from "./models/Order.js";

import {
  Confirmation
} from "./models/Confirmation.js";

import {
  startOrderSimulator,
  stopOrderSimulator
} from "./simulator/orderSimulator.js";

async function startServer() {

  try {

    await connectDatabase();

    await Promise.all([
      User.init(),
      Cart.init(),
      Order.init(),
      Confirmation.init()
    ]);

    const server = app.listen(
      env.PORT,
      "0.0.0.0",
      () => {

        console.log(
          `Twiggy API running on port ${env.PORT}`
        );

        startOrderSimulator();

        console.log(
    `MCP endpoint: http://localhost:${env.PORT}/mcp`
  );
      }
    );

    let shuttingDown = false;

    function shutdown() {

      if (shuttingDown) {
        return;
      }

      shuttingDown = true;

      stopOrderSimulator();

      server.close(async () => {

        await mongoose.disconnect();

        console.log(
          "Server stopped gracefully"
        );

        process.exit(0);
      });

      setTimeout(() => {
        process.exit(1);
      }, 10000).unref();
    }

    process.on("SIGINT", shutdown);

    process.on("SIGTERM", shutdown);

  } catch (error) {

    console.error(
      "Server startup failed:",
      error
    );

    process.exit(1);
  }
}

void startServer();
