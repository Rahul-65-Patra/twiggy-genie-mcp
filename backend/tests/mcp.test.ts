
import {

  describe,

  it,

  expect,

  beforeEach,

  afterEach

} from "vitest";

import {
  Client
} from "@modelcontextprotocol/sdk/client/index.js";

import {
  InMemoryTransport
} from "@modelcontextprotocol/sdk/inMemory.js";

import type {
  McpServer
} from "@modelcontextprotocol/sdk/server/mcp.js";

import {
  createMcpServer
} from "../src/mcp/server.js";

import {
  createMcpContext
} from "../src/mcp/context.js";

import {
  mcpSuccess,
  mcpError
} from "../src/mcp/response.js";

import {
  ApiError
} from "../src/utils/ApiError.js";

import {
  getMenuToolSchema,
  trackOrderToolSchema,
  placeOrderToolSchema,
  viewCartToolSchema
} from "../src/mcp/schemas.js";

describe("MCP User Context", () => {

  it("creates authenticated context", () => {

    const context =
      createMcpContext("user-123");

    expect(
      context.userId
    ).toBe("user-123");
  });

  it("rejects empty user identity", () => {

    expect(() =>

      createMcpContext("")

    ).toThrow();
  });

  it("creates immutable context", () => {

    const context =
      createMcpContext("user-123");

    expect(
      Object.isFrozen(context)
    ).toBe(true);
  });

});

describe("MCP Tool Responses", () => {

  it("returns structured success response", () => {

    const result =
      mcpSuccess({
        total: 200
      });

    expect(
      result.isError
    ).toBe(false);

    expect(
      result.structuredContent
    ).toEqual({

      success: true,

      data: {
        total: 200
      }
    });
  });

  it("returns safe commerce error", () => {

    const result = mcpError(

      new ApiError(
        422,
        "Allergen conflict"
      )
    );

    expect(
      result.isError
    ).toBe(true);

    expect(
      result.structuredContent
    ).toEqual({

      success: false,

      error: {

        code: "COMMERCE_ERROR",

        message: "Allergen conflict"
      }
    });
  });

  it("redacts sensitive response fields", () => {

    const result =
      mcpSuccess({

        token: "secret-token",

        password: "secret-password"
      });

    expect(
      result.structuredContent
    ).toEqual({

      success: true,

      data: {

        token: "[REDACTED]",

        password: "[REDACTED]"
      }
    });
  });

});

describe("MCP Input Validation", () => {

  it("requires restaurant ID", () => {

    expect(

      getMenuToolSchema.safeParse({})

        .success

    ).toBe(false);
  });

  it("rejects missing order ID", () => {

    expect(

      trackOrderToolSchema.safeParse({})

        .success

    ).toBe(false);
  });

  it("rejects empty order ID", () => {

    expect(

      trackOrderToolSchema.safeParse({

        orderId: ""

      }).success

    ).toBe(false);
  });

  it("rejects missing confirmation ID", () => {

    expect(

      placeOrderToolSchema.safeParse({})

        .success

    ).toBe(false);
  });

  it("rejects injected user identity", () => {

    expect(

      viewCartToolSchema.safeParse({

        userId: "another-user"

      }).success

    ).toBe(false);
  });

  it("accepts empty view cart arguments", () => {

    expect(

      viewCartToolSchema.safeParse({})

        .success

    ).toBe(true);
  });

});

describe("MCP Tool Registration", () => {

  let server: McpServer;

  let client: Client;

  beforeEach(async () => {

    server =
      createMcpServer(
        "507f1f77bcf86cd799439011"
      );

    client = new Client({

      name: "test-client",

      version: "1.0.0"
    });

    const [
      clientTransport,
      serverTransport
    ] = InMemoryTransport
      .createLinkedPair();

    await server.connect(
      serverTransport
    );

    await client.connect(
      clientTransport
    );
  });

  afterEach(async () => {

    await client.close();

    await server.close();
  });

  it("registers exactly eight required tools", async () => {

    const result =
      await client.listTools();

    const names =
      result.tools
        .map(tool => tool.name)
        .sort();

    expect(names).toEqual([

      "add_to_cart",

      "cancel_order",

      "get_menu",

      "place_order",

      "preview_order",

      "search_restaurants",

      "track_order",

      "view_cart"
    ]);
  });

  it("provides input schemas", async () => {

    const result =
      await client.listTools();

    for (const tool of result.tools) {

      expect(
        tool.inputSchema
      ).toBeDefined();

      expect(
        tool.inputSchema.type
      ).toBe("object");
    }
  });

  it("provides output schemas", async () => {

    const result =
      await client.listTools();

    for (const tool of result.tools) {

      expect(
        tool.outputSchema
      ).toBeDefined();
    }
  });

  it("marks place_order as destructive", async () => {

    const result =
      await client.listTools();

    const tool = result.tools.find(

      item =>
        item.name === "place_order"
    );

    expect(

      tool?.annotations
        ?.destructiveHint

    ).toBe(true);
  });

  it("marks view_cart as read only", async () => {

    const result =
      await client.listTools();

    const tool = result.tools.find(

      item =>
        item.name === "view_cart"
    );

    expect(

      tool?.annotations
        ?.readOnlyHint

    ).toBe(true);
  });

  it("does not expose approval endpoints as tools", async () => {

    const result =
      await client.listTools();

    const names =
      result.tools.map(
        tool => tool.name
      );

    expect(names)
      .not.toContain("approve_order");

    expect(names)
      .not.toContain("approve_extra");
  });

});
