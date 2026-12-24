<<<<<<< HEAD

## Model Context Protocol (MCP)

Twiggy Genie exposes an authenticated remote MCP server
using the official Model Context Protocol TypeScript SDK
and Streamable HTTP transport.

### MCP Endpoint

Local:

http://localhost:5000/mcp

Production:

Replace this with the deployed backend MCP endpoint.

### Authentication

Every MCP request requires:

Authorization: Bearer YOUR_JWT_TOKEN

Evaluation users can obtain a JWT using:

POST /api/eval/token

Example evaluation profile:

{
  "diet": "veg",
  "allergens": ["peanut"],
  "city": "Bengaluru",
  "budget": 500
}

### Available MCP Tools

| Tool | Description |
| --- | --- |
| search_restaurants | Search restaurants |
| get_menu | Retrieve a restaurant menu |
| add_to_cart | Add a dish to the cart |
| view_cart | Retrieve the current cart |
| preview_order | Generate an order preview |
| place_order | Place a confirmed order |
| track_order | Retrieve order status |
| cancel_order | Cancel an eligible order |

### MCP Inspector

Run:

npx @modelcontextprotocol/inspector

Select Streamable HTTP transport.

Enter the MCP endpoint and configure the Bearer
authentication header.

### Testing

Run the MCP registration and validation tests:

npm run test:mcp

With the backend running, execute the remote smoke test:

npm run mcp:smoke

### Security

All MCP tools use the same authenticated commerce
services as the REST API.

Diet, allergens, budget, restaurant availability,
confirmation ownership, expiry, and cart consistency
are validated by the backend.

MCP clients must obtain explicit user consent before
placing or cancelling orders.

High-value approval endpoints are not exposed as
autonomous MCP tools.
=======
# twiggy-genie-mcp
>>>>>>> 1ac9bc0e353ef52e9e8cd99fd2cc4b772327778c
