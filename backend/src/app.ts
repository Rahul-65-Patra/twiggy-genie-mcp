
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";

import { env } from "./config/env.js";

// ======================================
// REST API ROUTERS
// ======================================

import authRoutes from "./routes/auth.routes.js";
import evalRoutes from "./routes/eval.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";

import groupOrderRouter from
  "./routes/group-order.routes.js";

// ======================================
// MCP ROUTER
// ======================================

import mcpRouter from "./mcp/transport.js";

// ======================================
// SECURITY MIDDLEWARE
// ======================================

import {
  securityMiddleware
} from "./middleware/security.middleware.js";

// ======================================
// ERROR MIDDLEWARE
// ======================================

import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware.js";

// ======================================
// INITIALIZE EXPRESS APPLICATION
// ======================================

const app = express();

app.disable("x-powered-by");

if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ======================================
// HELMET SECURITY
// ======================================

app.use(helmet());

// ======================================
// CORS CONFIGURATION
// ======================================

app.use(
  cors({
    origin: env.FRONTEND_URL,

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS"
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
      "Mcp-Protocol-Version",
      "Mcp-Session-Id"
    ],

    exposedHeaders: [
      "Mcp-Session-Id",
      "Mcp-Protocol-Version"
    ]
  })
);

// ======================================
// JSON MIDDLEWARE
// ======================================

app.use(
  express.json({
    limit: "1mb",
  })
);

// ======================================
// API SECURITY MIDDLEWARE
// ======================================

app.use("/api", securityMiddleware);

// ======================================
// MCP ENDPOINT
// ======================================

app.use("/mcp", mcpRouter);

// ======================================
// API RATE LIMITER
// ======================================

app.use(
  "/api",
  rateLimit({
    windowMs: 60 * 1000,

    limit: 600,

    standardHeaders: true,

    legacyHeaders: false,

    message: {
      success: false,
      message: "Too many requests",
    },
  })
);

// ======================================
// ROOT ENDPOINT
// ======================================

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Welcome to Twiggy Commerce API",
    version: "1.0.0",
  });
});

// ======================================
// HEALTH CHECK
// ======================================

app.get("/api/health", (_req, res) => {

  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,

    status: connected
      ? "healthy"
      : "unavailable",

    database: connected
      ? "connected"
      : "disconnected",

    timestamp: new Date().toISOString(),
  });
});

// ======================================
// AUTHENTICATION
// ======================================

app.use("/api/auth", authRoutes);

app.use("/api/eval", evalRoutes);

// ======================================
// COMMERCE API
// ======================================

app.use("/api/restaurants", restaurantRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/orders", orderRoutes);

// ======================================
// SHARED GROUP ORDER API
// ======================================

app.use(
  "/api/groups",
  groupOrderRouter
);

// ======================================
// ERROR HANDLING
// ======================================

app.use(notFoundHandler);

app.use(errorHandler);

// ======================================
// EXPORT APPLICATION
// ======================================

export default app;
