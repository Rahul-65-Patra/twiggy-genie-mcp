
import {
  McpServer
} from "@modelcontextprotocol/sdk/server/mcp.js";

import {
  createMcpContext
} from "./context.js";

import {
  MCP_SERVER_INSTRUCTIONS
} from "./instructions.js";

import {
  registerRestaurantTools
} from "./tools/restaurant.tools.js";

import {
  registerCartTools
} from "./tools/cart.tools.js";

import {
  registerOrderTools
} from "./tools/order.tools.js";

export const MCP_SERVER_NAME =
  "twiggy-genie";

export const MCP_SERVER_VERSION =
  "1.0.0";

export function createMcpServer(
  userId: string
): McpServer {

  const context =
    createMcpContext(userId);

  const server = new McpServer(

    {
      name: MCP_SERVER_NAME,

      version: MCP_SERVER_VERSION
    },

    {
      instructions:
        MCP_SERVER_INSTRUCTIONS,

      capabilities: {

        tools: {}
      }
    }
  );

  registerRestaurantTools(
    server,
    context
  );

  registerCartTools(
    server,
    context
  );

  registerOrderTools(
    server,
    context
  );

  return server;
}
