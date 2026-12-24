
import {
  Client
} from "@modelcontextprotocol/sdk/client/index.js";

import {
  StreamableHTTPClientTransport
} from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE_URL =
  process.env.TEST_API_URL ??
  "http://localhost:5000";

const REQUIRED_TOOLS = [

  "search_restaurants",

  "get_menu",

  "add_to_cart",

  "view_cart",

  "preview_order",

  "place_order",

  "track_order",

  "cancel_order"
];

async function createEvaluationToken():
  Promise<string> {

  const response = await fetch(

    `${BASE_URL}/api/eval/token`,

    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify({

        diet: "veg",

        allergens: [
          "peanut"
        ],

        city: "Bengaluru",

        budget: 500
      })
    }
  );

  if (!response.ok) {

    throw new Error(
      `Eval token request failed: ${response.status}`
    );
  }

  const data = await response.json() as {

    token?: string
  };

  if (!data.token) {

    throw new Error(
      "Evaluation token missing"
    );
  }

  return data.token;
}

async function main(): Promise<void> {

  console.log(
    "Starting Twiggy Genie MCP test..."
  );

  const token =
    await createEvaluationToken();

  console.log(
    "Evaluation user created"
  );

  const transport =
    new StreamableHTTPClientTransport(

      new URL(`${BASE_URL}/mcp`),

      {
        requestInit: {

          headers: {

            Authorization:
              `Bearer ${token}`
          }
        }
      }
    );

  const client = new Client(

    {
      name: "twiggy-genie-test-client",

      version: "1.0.0"
    },

    {
      capabilities: {}
    }
  );

  try {

    await client.connect(
      transport
    );

    console.log(
      "MCP connection successful"
    );

    const result =
      await client.listTools();

    const names = result.tools.map(
      tool => tool.name
    );

    console.log(
      "\nAvailable MCP tools:"
    );

    for (const name of names) {

      console.log(` - ${name}`);
    }

    for (
      const requiredTool of REQUIRED_TOOLS
    ) {

      if (
        !names.includes(requiredTool)
      ) {

        throw new Error(
          `Missing tool: ${requiredTool}`
        );
      }
    }

    console.log(
      "\nAll required tools are registered"
    );

    const searchResult =
      await client.callTool({

        name: "search_restaurants",

        arguments: {}
      });

    if (searchResult.isError) {

      throw new Error(
        "Restaurant search tool failed"
      );
    }

    console.log(
      "\nRestaurant search successful"
    );

    const cartResult =
      await client.callTool({

        name: "view_cart",

        arguments: {}
      });

    if (cartResult.isError) {

      throw new Error(
        "View cart tool failed"
      );
    }

    console.log(
      "\nCart tool successful"
    );

    console.log(
      JSON.stringify(
        cartResult.structuredContent ??
        cartResult.content,
        null,
        2
      )
    );

    console.log(
      "\nMCP smoke test passed"
    );

  } finally {

    await client.close();
  }
}

main().catch(error => {

  console.error(
    "MCP test failed:",
    error instanceof Error
      ? error.message
      : "Unknown error"
  );

  process.exitCode = 1;
});
