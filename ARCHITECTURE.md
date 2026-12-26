
## MCP Server Architecture

The MCP server provides an authenticated interface
between external AI clients and the Twiggy Genie
commerce backend.

### Transport

The server uses stateless Streamable HTTP transport
at the /mcp endpoint.

Each HTTP request is authenticated independently.

The server creates a user-scoped MCP context using
the verified JWT identity.

Commerce state is persisted in MongoDB rather than
in MCP transport sessions.

### Tool Registration

Eight required MCP tools are registered using the
official TypeScript SDK.

Restaurant tools delegate to the restaurant service.

Cart tools delegate to the cart service.

Order tools delegate to the order service.

### Input and Output Validation

Tool inputs reuse existing Zod commerce schemas.

Tool outputs provide structured JSON results and
text content for compatible MCP clients.

Sensitive response fields are redacted.

### Security Boundaries

The authenticated user ID is never accepted as a
tool argument.

Tool annotations identify read-only and destructive
operations but do not replace authorization.

Backend commerce guardrails are independent of
model instructions.

Restaurant descriptions are treated as untrusted
data and excluded from agent-facing responses.

### Confirmation

Order placement requires a valid confirmation ID
bound to the authenticated user and cart snapshot.

High-value orders require additional approval state.

The Genie interface must obtain explicit user consent
before invoking sensitive operations.

External MCP clients must implement their own
human approval interaction.

### Known Limitations

Stateless MCP transport does not maintain a
persistent server-to-client event stream.

The MCP server uses Bearer JWT authentication rather
than a complete OAuth discovery and authorization flow.

External clients must support custom Bearer headers.

A confirmation ID alone does not prove that a human
reviewed and approved an ordinary order.

Human consent enforcement is handled by the client
interaction flow.




## Genie AI Agent Architecture

The Genie AI agent runs in a Next.js server route.

Google Gemini is accessed through the Vercel AI SDK.

The agent discovers tools from the remote MCP server
using the official Model Context Protocol client SDK.

### Request Lifecycle

1. Receive the chat request.
2. Validate the Bearer token using the backend.
3. Retrieve the authenticated user profile.
4. Validate the conversation input.
5. Connect a user-scoped MCP client.
6. Discover and allowlist available tools.
7. Build the system prompt.
8. Stream Gemini responses and tool events.
9. Close the MCP client after execution.

### Tool Execution

Restaurant discovery, menu retrieval, cart addition,
cart viewing, order preview, and order tracking
are executed through MCP.

Cart quantity updates and item removal reuse the
existing REST commerce endpoints.

### Human Approval

The AI agent cannot autonomously invoke place_order
or cancel_order.

These operations are separated into the checkout
route and user-facing confirmation flow.

The backend remains responsible for confirmation
ownership, expiry, approval state, cart consistency,
and replay prevention.

### Prompt Injection Defense

Restaurant and menu data are treated as untrusted.

Client-supplied system messages are rejected.

Client-supplied historical tool outputs are removed
before model processing.

The model receives only allowlisted tools.

Security-sensitive commerce rules are enforced
independently by backend code.

### Cost Control

The AI agent uses a bounded number of tool steps.

Token usage is recorded in server logs.

Model selection is configurable through environment
variables.

### Known Limitations

The current chat history is not persisted to MongoDB.

Client-supplied conversation text is untrusted.

The frontend approval flow does not cryptographically
prove that a human clicked a button.

Full integration testing is required to verify all
security and commerce behavior.
