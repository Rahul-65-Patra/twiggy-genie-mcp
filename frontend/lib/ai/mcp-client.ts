
import {
  Client
} from "@modelcontextprotocol/sdk/client/index.js";

import {
  StreamableHTTPClientTransport
} from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export async function createTwiggyMcpClient(
  token: string
): Promise<Client> {

  const mcpUrl =
    process.env.TWIGGY_MCP_URL;

  if (!mcpUrl) {
    throw new Error(
      "TWIGGY_MCP_URL is not configured"
    );
  }

  const transport =
    new StreamableHTTPClientTransport(
      new URL(mcpUrl),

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
      name: "twiggy-genie-ai-agent",
      version: "1.0.0"
    },
    {
      capabilities: {}
    }
  );

  try {
    await client.connect(transport);

    return client;

  } catch (error) {

    await client.close().catch(
      () => undefined
    );

    throw error;
  }
}

export async function closeMcpClient(
  client: Client
): Promise<void> {

  try {
    await client.close();

  } catch {
    console.error(
      "[Genie] MCP client cleanup failed"
    );
  }
}
