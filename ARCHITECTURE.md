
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
