
import {
  Router
} from "express";

import type {
  Request,
  Response
} from "express";

import {
  StreamableHTTPServerTransport
} from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import {
  createMcpServer
} from "./server.js";

import {
  authenticateToken
} from "../middleware/auth.middleware.js";

import {
  hasUnsafeKeys
} from "../middleware/security.middleware.js";

const router = Router();

// ======================================
// JSON-RPC ERROR RESPONSE
// ======================================

function sendRpcError(

  res: Response,

  status: number,

  code: number,

  message: string,

  id: string | number | null = null

): void {

  res.status(status).json({

    jsonrpc: "2.0",

    error: {
      code,
      message
    },

    id
  });
}

// ======================================
// REQUEST ID
// ======================================

function getRequestId(
  body: unknown
): string | number | null {

  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {

    return null;
  }

  const id =
    (body as Record<string, unknown>).id;

  if (
    typeof id === "string" ||
    typeof id === "number"
  ) {

    return id;
  }

  return null;
}

// ======================================
// ORIGIN VALIDATION
// ======================================

function isOriginAllowed(
  req: Request
): boolean {

  const origin = req.get("origin");

  if (!origin) {

    // Non-browser MCP clients may omit Origin.

    return true;
  }

  const configuredOrigins = (
    process.env.MCP_ALLOWED_ORIGINS ?? ""
  )
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);

  const allowedOrigins = new Set(
    configuredOrigins
  );

  if (
    process.env.NODE_ENV !== "production"
  ) {

    allowedOrigins.add(
      "http://localhost:3000"
    );

    allowedOrigins.add(
      "http://localhost:6274"
    );

    allowedOrigins.add(
      "http://127.0.0.1:6274"
    );
  }

  return allowedOrigins.has(origin);
}

// ======================================
// MCP REQUEST HANDLER
// ======================================

router.post("/", async (
  req: Request,
  res: Response
) => {

  const requestId =
    getRequestId(req.body);

  if (!isOriginAllowed(req)) {

    sendRpcError(

      res,

      403,

      -32000,

      "Origin is not allowed",

      requestId
    );

    return;
  }

  let userId: string;

  // ======================================
  // AUTHENTICATE EVERY MCP REQUEST
  // ======================================

  try {

    userId = await authenticateToken(
      req.headers.authorization
    );

  } catch {

    res.setHeader(
      "WWW-Authenticate",
      "Bearer"
    );

    sendRpcError(

      res,

      401,

      -32001,

      "Valid Bearer authentication is required",

      requestId
    );

    return;
  }

  if (hasUnsafeKeys(req.body)) {

    sendRpcError(

      res,

      400,

      -32602,

      "Unsafe request parameters",

      requestId
    );

    return;
  }

  // ======================================
  // CREATE USER-SCOPED SERVER
  // ======================================

  const server =
    createMcpServer(userId);

  const transport =
    new StreamableHTTPServerTransport({

      sessionIdGenerator: undefined,

      enableJsonResponse: true
    });

  let closed = false;

  async function cleanup(): Promise<void> {

    if (closed) {

      return;
    }

    closed = true;

    try {

      await transport.close();

    } catch {

      console.error(
        "[MCP] Transport cleanup failed"
      );
    }

    try {

      await server.close();

    } catch {

      console.error(
        "[MCP] Server cleanup failed"
      );
    }
  }

  res.on("close", () => {

    void cleanup();
  });

  try {

    await server.connect(
      transport
    );

    await transport.handleRequest(

      req,

      res,

      req.body
    );

  } catch {

    console.error(
      "[MCP] Request processing failed"
    );

    if (!res.headersSent) {

      sendRpcError(

        res,

        500,

        -32603,

        "Internal MCP server error",

        requestId
      );
    }

    await cleanup();
  }
});

// ======================================
// STATELESS GET / DELETE HANDLERS
// ======================================

router.all("/", async (
  req: Request,
  res: Response
) => {

  if (!isOriginAllowed(req)) {

    sendRpcError(
      res,
      403,
      -32000,
      "Origin is not allowed"
    );

    return;
  }

  try {

    await authenticateToken(
      req.headers.authorization
    );

  } catch {

    res.setHeader(
      "WWW-Authenticate",
      "Bearer"
    );

    sendRpcError(
      res,
      401,
      -32001,
      "Valid Bearer authentication is required"
    );

    return;
  }

  res.setHeader(
    "Allow",
    "POST"
  );

  sendRpcError(

    res,

    405,

    -32000,

    "This stateless MCP endpoint supports POST requests"
  );
});

export default router;
