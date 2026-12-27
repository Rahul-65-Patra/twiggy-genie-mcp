# Twiggy Genie – System Architecture

## 1. Introduction

Twiggy Genie is an AI-powered food ordering application that allows users to discover restaurants, find suitable dishes, manage their carts, and place food orders using natural language.

The main idea behind this project is to make food ordering easier by allowing users to communicate with an AI assistant instead of manually searching through restaurants and menus.

For example, a user can say:

> Find me something spicy under ₹300 that arrives within 30 minutes. I am vegetarian and allergic to peanuts.

The system needs to understand the request, search the available food catalogue, respect the user's dietary restrictions, check the budget, calculate the estimated delivery time, and present suitable options.

The application is divided into three main systems:

1. Twiggy Commerce Backend.
2. Twiggy MCP Server.
3. Genie AI Web Application.

Each system has a separate responsibility, but they work together to provide a complete food ordering experience.

---

## 2. Project Objectives

The main objectives of this project are:

- Enable food ordering through natural language.
- Allow external AI assistants to access commerce operations through MCP.
- Provide personalized restaurant and food recommendations.
- Maintain secure user authentication and data isolation.
- Enforce dietary, allergen, budget, and restaurant availability restrictions.
- Prevent unauthorized or duplicate order placement.
- Provide a clear order confirmation process.
- Support multi-turn conversations.
- Simulate the complete food delivery lifecycle.
- Evaluate AI behavior using reproducible test cases.

The AI model is responsible for understanding user requests. The backend is responsible for validating and executing business operations.

This separation is important because AI-generated decisions cannot always be trusted without validation.

---

## 3. Technology Stack

| Technology | Where It Is Used | Purpose |
|---|---|---|
| Next.js | Frontend and server-side API routes | Web application and AI integration |
| React | Frontend components | Interactive user interface |
| TypeScript | Frontend, backend and MCP server | Type safety and maintainability |
| Tailwind CSS | Frontend | Styling and responsive design |
| Lucide React | Frontend | Interface icons |
| Node.js | Backend runtime | Server-side JavaScript execution |
| Express.js | Commerce backend | REST API development |
| MongoDB Atlas | Database | Persistent application data |
| Mongoose | Backend data layer | Database schemas and queries |
| Google Gemini | AI agent | Natural language understanding |
| Vercel AI SDK | AI integration | Model communication and streaming |
| MCP TypeScript SDK | MCP server and client | Standardized AI tool communication |
| Zod | Validation layer | Runtime input and schema validation |
| JWT | Authentication | User identity verification |
| bcrypt | Authentication | Password hashing |
| Helmet | Express middleware | HTTP security headers |
| CORS | Express middleware | Browser origin restrictions |
| Express Rate Limit | Backend middleware | Request rate limiting |
| Vitest | Testing | Unit and integration tests |
| Supertest | Backend testing | HTTP endpoint testing |
| Git and GitHub | Development | Version control and source code management |
| Render | Backend deployment | Commerce API and MCP hosting |
| Vercel | Frontend deployment | Next.js application hosting |

### 3.1 Why Next.js?

Next.js is used because the application requires both an interactive frontend and server-side AI integration.

The frontend handles user interactions, while Next.js API routes communicate with Gemini and the remote MCP server.

Keeping AI requests on the server prevents the Gemini API key from being exposed to the browser.

### 3.2 Why Node.js and Express?

Node.js and Express provide a lightweight environment for building the commerce backend.

Express is used to organize authentication, restaurant, cart, order, and evaluation endpoints.

The same backend services can be reused by REST controllers and MCP tool handlers.

### 3.3 Why MongoDB?

MongoDB is used because the application contains document-oriented data such as restaurant menus, user preferences, cart items, and order histories.

Mongoose provides schema validation, relationships, indexes, and database operations.

MongoDB Atlas allows the deployed backend to access the database without depending on a local machine.

### 3.4 Why TypeScript?

TypeScript is used throughout the project to maintain consistent data structures and reduce development errors.

It helps define user profiles, restaurant records, dishes, carts, orders, tool inputs, and API responses.

TypeScript provides compile-time checks, while Zod provides runtime validation.

### 3.5 Why Google Gemini?

Google Gemini is used as the language model because it supports natural language understanding and tool calling.

The model interprets user requests, selects appropriate tools, asks clarifying questions, and generates conversational responses.

Gemini does not directly access the database or bypass backend validation.

### 3.6 Why MCP?

The Model Context Protocol provides a standardized way for AI assistants to discover and execute external tools.

Instead of creating separate commerce integrations for every AI assistant, Twiggy exposes its commerce operations through a common MCP server.

Compatible external clients can connect to the same server and use the same business logic as the Genie web application.

---

## 4. High-Level System Architecture

```mermaid
flowchart TD
    USER[User]
    EXTERNAL[External MCP Client]
    FRONTEND[Next.js Web Application]
    AGENT[Genie AI Agent]
    GEMINI[Google Gemini]
    MCP[Remote MCP Server]
    REST[Express REST API]
    AUTH[Authentication and Validation]
    SERVICES[Commerce Services]
    GUARDS[Backend Guardrails]
    DATABASE[(MongoDB Atlas)]
    SIMULATOR[Order Status Simulator]

    USER --> FRONTEND
    FRONTEND --> AGENT
    FRONTEND --> REST
    AGENT <--> GEMINI
    AGENT <--> MCP
    EXTERNAL <--> MCP
    MCP --> AUTH
    REST --> AUTH
    AUTH --> SERVICES
    SERVICES --> GUARDS
    GUARDS --> DATABASE
    SIMULATOR --> DATABASE
```

### 4.1 Architecture Explanation

The application has two main entry points.

The first entry point is the Genie web application, where users interact with the AI assistant through a chat interface.

The second entry point is the remote MCP server, which allows compatible external AI clients to access Twiggy's commerce tools.

Both entry points use the same backend commerce services.

This means restaurant search, cart validation, order placement, and security rules do not need to be implemented separately for every client.

The database remains the central source of application state.

---

## 5. Project Directory Structure

The project is organized into separate frontend, backend, dataset, and evaluation directories.

```text
twiggy-genie/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── schemas/
│   │   ├── guards/
│   │   ├── mcp/
│   │   ├── scripts/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/
│   │   │   └── checkout/
│   │   ├── login/
│   │   ├── signup/
│   │   ├── chat/
│   │   ├── explore/
│   │   ├── restaurants/
│   │   ├── orders/
│   │   ├── profile/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── dataset/
│   ├── restaurants.json
│   ├── restaurants.csv
│   ├── dishes.json
│   ├── dishes.csv
│   ├── intents.json
│   └── README.md
│
├── evals/
│   ├── src/
│   ├── results/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
├── README.md
└── ARCHITECTURE.md
```

This structure describes the main architectural modules. Supporting files may differ between development revisions.

### 5.1 Backend Directory Responsibilities

| Directory | Responsibility |
|---|---|
| config | Environment variables and database connection |
| models | Mongoose database schemas |
| controllers | HTTP request and response handling |
| routes | REST API endpoint definitions |
| services | Core commerce and authentication logic |
| middleware | Authentication, security and error handling |
| schemas | Zod validation schemas |
| guards | Diet, allergy, budget and confirmation checks |
| mcp | MCP transport, context and tool registration |
| scripts | Dataset seeding and development utilities |
| utils | JWT, distance calculation and security helpers |
| tests | Automated backend tests |

### 5.2 Frontend Directory Responsibilities

| Directory | Responsibility |
|---|---|
| app | Next.js pages and server-side API routes |
| components | Reusable user interface components |
| context | Authentication and cart state management |
| hooks | Reusable frontend behavior |
| lib | API clients, AI configuration and utility functions |
| types | TypeScript interfaces |
| public | Static application assets |

---

## 6. Dataset Architecture

The project uses the restaurant and dish dataset supplied with the assessment.

| Dataset | Records |
|---|---:|
| Restaurants | 120 |
| Dishes | 3,000 |
| Supported cities | 6 |
| Sample evaluation intents | 40 |

The supported cities are:

- Bengaluru
- Mumbai
- Delhi
- Hyderabad
- Chennai
- Pune

### 6.1 Restaurant Data

Restaurant records contain information such as:

- Restaurant ID
- Restaurant name
- City
- Cuisine
- Description
- Latitude and longitude
- Rating
- Opening hours
- Availability status
- Price band

### 6.2 Dish Data

Dish records contain:

- Dish ID
- Restaurant ID
- Dish name
- Vegetarian or non-vegetarian classification
- Jain-friendly status
- Spice level
- Allergens
- Price
- Preparation time
- Rating

### 6.3 Dataset Seeding

The seeding script reads the supplied JSON files and inserts or updates the restaurant and dish records in MongoDB.

Original restaurant and dish identifiers are preserved so that evaluation results can be compared with the supplied dataset.

The application queries MongoDB during normal operation instead of repeatedly reading the original JSON files.

The CSV files are retained as reference data.

---

## 7. Database Architecture

MongoDB is the persistent storage layer of the application.

The main database collections are:

| Collection | Purpose |
|---|---|
| users | Accounts and food preferences |
| restaurants | Restaurant catalogue |
| dishes | Restaurant menu items |
| carts | Active user shopping carts |
| orders | Placed orders and status history |
| confirmations | Temporary checkout confirmation records |

### 7.1 Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o| CART : owns
    USER ||--o{ ORDER : places
    USER ||--o{ CONFIRMATION : requests
    RESTAURANT ||--o{ DISH : contains
    CART ||--o{ CART_ITEM : includes
    DISH ||--o{ CART_ITEM : references
    CART ||--o{ CONFIRMATION : generates
    ORDER ||--o{ ORDER_ITEM : contains
```

Cart items and order items are embedded documents rather than independent collections.

### 7.2 User Model

The user model stores:

- Name
- Email
- Hashed password
- City
- Delivery address
- Latitude and longitude
- Dietary preference
- Allergen restrictions
- Default budget
- Evaluation user indicator
- Creation and update timestamps

Passwords are not returned in normal user profile responses.

### 7.3 Restaurant Model

The restaurant model stores the original restaurant identifier, name, location, cuisine, rating, opening hours, and availability.

The restaurant availability field is checked before adding dishes and placing orders.

Restaurant descriptions are stored as dataset information but are not trusted as AI instructions.

### 7.4 Dish Model

The dish model stores the original dish identifier and its associated restaurant identifier.

It also stores dietary classification, allergen information, Jain-friendly status, spice level, price, preparation time, and rating.

These fields are used by restaurant search and backend guardrails.

### 7.5 Cart Model

Each user has an independent cart.

The cart contains:

- User identifier
- Selected dishes
- Restaurant identifiers
- Quantities
- Unit prices
- Cart version
- Request-specific budget limit
- Additional allergens
- Requested dietary restriction
- Maximum delivery ETA

The cart version changes when the cart is modified.

This helps detect stale order previews and concurrent cart modifications.

### 7.6 Order Model

The order model stores a snapshot of the purchased items and checkout details.

It contains:

- Unique order identifier
- User identifier
- Confirmation identifier
- Ordered items
- Subtotal
- Delivery fee
- Total amount
- Delivery address
- Estimated delivery time
- Current order status
- Status history

Order snapshots preserve the original purchase details even if menu information changes later.

### 7.7 Confirmation Model

The confirmation model stores temporary checkout authorization information.

It contains:

- Confirmation identifier
- User identifier
- Cart identifier
- Cart version
- Cart snapshot hash
- Order total
- Expiration time
- Used status
- High-value approval state

Confirmation records are designed to prevent expired, stale, cross-user, and repeated checkout operations.

---

## 8. Backend Architecture

The backend is built using Node.js, Express, TypeScript, Mongoose, and Zod.

It follows a layered architecture.

```mermaid
flowchart TD
    REQUEST[Incoming Request]
    ROUTE[Express Route]
    MIDDLEWARE[Authentication Middleware]
    VALIDATION[Zod Validation]
    CONTROLLER[Controller]
    SERVICE[Business Service]
    GUARD[Security Guardrails]
    MODEL[Mongoose Model]
    DB[(MongoDB)]
    RESPONSE[API Response]

    REQUEST --> ROUTE
    ROUTE --> MIDDLEWARE
    MIDDLEWARE --> VALIDATION
    VALIDATION --> CONTROLLER
    CONTROLLER --> SERVICE
    SERVICE --> GUARD
    GUARD --> MODEL
    MODEL --> DB
    DB --> RESPONSE
```

### 8.1 Route Layer

Routes define the available HTTP endpoints.

For example:

- Authentication routes handle signup and login.
- Restaurant routes handle search and menu retrieval.
- Cart routes handle cart operations.
- Order routes handle preview, approval, placement, tracking, and cancellation.

Routes delegate business logic rather than directly implementing database operations.

### 8.2 Controller Layer

Controllers receive validated HTTP requests, call the appropriate services, and return structured responses.

Controllers are responsible for HTTP-level behavior, including response status codes.

### 8.3 Service Layer

Services contain the main business logic.

For example, the cart service validates a dish before adding it to a user's cart.

The order service validates the cart and confirmation before creating an order.

Both REST controllers and MCP handlers reuse these services.

### 8.4 Model Layer

Mongoose models define database structures, validation rules, indexes, and persistence operations.

### 8.5 Guardrail Layer

Guardrails enforce security-sensitive business rules.

They operate independently of the AI model.

### 8.6 Middleware Layer

Middleware handles common request-processing responsibilities such as:

- JWT authentication
- Request validation
- CORS
- Rate limiting
- Security headers
- Error handling

---

## 9. Authentication and User Profile

The authentication system uses JWT and bcrypt.

### 9.1 Signup Flow

1. The user opens the signup page.
2. The user enters account information.
3. The user selects a city and dietary preference.
4. The user provides an address, allergens, and budget.
5. The frontend sends the information to the backend.
6. Zod validates the request.
7. bcrypt hashes the password.
8. The backend creates the user in MongoDB.
9. A signed JWT is generated.
10. The frontend establishes the authenticated session.

### 9.2 Login Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as MongoDB

    U->>F: Enter email and password
    F->>B: POST /api/auth/login
    B->>D: Find user by email
    D-->>B: User record
    B->>B: Verify password using bcrypt
    B->>B: Generate signed JWT
    B-->>F: User profile and access token
    F-->>U: Open authenticated application
```

### 9.3 JWT Authentication

Protected requests include an Authorization header.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

The backend verifies the token and extracts the authenticated user identifier.

That identity is used to scope cart, order, profile, and MCP operations.

The user identifier is not accepted as a model-controlled MCP tool parameter.

### 9.4 User Isolation

Every cart and order belongs to a specific user.

A user must not be able to retrieve or modify another user's cart or order simply by supplying its identifier.

Ownership is checked inside backend operations.

### 9.5 Frontend Session Management

The frontend authentication context manages the authenticated user, access token, login state, logout, and profile refresh.

The current session-storage approach is convenient for the assessment application, but JavaScript-accessible tokens require strong protection against cross-site scripting.

An HttpOnly cookie-based session architecture is a possible future improvement.

---

## 10. Commerce REST API

The REST API supports the web application's authentication and commerce operations.

### 10.1 Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/signup | Create an account |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/profile | Retrieve profile |
| PATCH | /api/auth/profile | Update profile |

### 10.2 Restaurant Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/restaurants/search | Search restaurants and dishes |
| GET | /api/restaurants/:restaurantId/menu | Retrieve a restaurant menu |

### 10.3 Cart Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/cart | Retrieve active cart |
| POST | /api/cart/add | Add a dish |
| PATCH | /api/cart/items/:dishId | Update item quantity |
| DELETE | /api/cart/items/:dishId | Remove an item |
| DELETE | /api/cart/clear | Clear the cart |

### 10.4 Order Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/orders | Retrieve order history |
| POST | /api/orders/preview | Generate order preview |
| POST | /api/orders/approve | Record initial approval |
| POST | /api/orders/approve-extra | Record high-value approval |
| POST | /api/orders/place | Place an order |
| GET | /api/orders/:orderId | Track an order |
| POST | /api/orders/:orderId/cancel | Cancel an eligible order |

### 10.5 System and Evaluation Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Check backend health |
| POST | /api/eval/token | Create a fresh evaluation user |
| POST | /mcp | Process authenticated MCP requests |

The route names above describe the intended application contract. The deployed implementation must preserve the mandatory evaluation endpoint and MCP tool names exactly.

---

## 11. Restaurant Search Architecture

Restaurant search is implemented in the backend rather than relying on Gemini to generate restaurant information.

### 11.1 Search Process

1. Retrieve the authenticated user profile.
2. Identify the user's city.
3. Retrieve restaurants available in that city.
4. Apply restaurant availability filters.
5. Apply cuisine and rating filters.
6. Retrieve matching dishes.
7. Validate dietary restrictions.
8. Validate allergens.
9. Apply price and spice-level filters.
10. Calculate estimated delivery time.
11. Apply the requested delivery-time limit.
12. Return structured restaurant and dish results.

### 11.2 Supported Search Constraints

The search architecture supports:

- City
- Cuisine
- Dietary preference
- Jain-friendly food
- Allergen exclusions
- Maximum price
- Minimum rating
- Spice level
- Maximum estimated delivery time

Saved user restrictions remain active even when the user does not repeat them in every conversation.

### 11.3 Restaurant Availability

Closed restaurants are excluded from orderable recommendations.

Restaurant availability is checked again during cart and checkout operations.

This prevents a previously retrieved restaurant from being treated as permanently available.

---

## 12. Delivery ETA Calculation

The application estimates delivery time using dish preparation time and geographic distance.

Restaurant coordinates come from the supplied dataset.

User coordinates come from the user profile or supported city defaults.

The Haversine formula is used to estimate the geographic distance between two coordinates.

```text
Estimated delivery time =
Food preparation time + Estimated travel time
```

The travel-time calculation uses an assumed average travel speed and a road-distance adjustment.

For example:

```text
Preparation time: 15 minutes
Estimated travel time: 10 minutes

Estimated delivery time: 25 minutes
```

These are simulated delivery estimates.

The application does not use live delivery-partner locations, traffic conditions, or a commercial routing service.

---

## 13. Cart Management Architecture

The cart service manages the user's selected dishes and quantities.

### 13.1 Adding an Item

When a user requests a dish:

1. The backend identifies the authenticated user.
2. The dish is retrieved from MongoDB.
3. The associated restaurant is retrieved.
4. Restaurant availability is checked.
5. The user's dietary preference is checked.
6. Allergen restrictions are checked.
7. Quantity is validated.
8. The current dish price is retrieved.
9. The proposed cart total is calculated.
10. Budget and ETA constraints are checked.
11. The cart is updated if all checks pass.

If any required validation fails, the item must not be added.

### 13.2 Updating Quantity

A quantity update changes the selected item's quantity and recalculates the cart.

For example:

> Make it two.

The agent should identify the intended cart item from the conversation and current cart state.

The quantity update is executed through the existing REST commerce endpoint.

If the intended item is ambiguous, the agent should ask for clarification.

### 13.3 Removing an Item

The user can remove a dish through the cart interface or an agent-supported cart removal operation.

The backend updates the cart and increments its version.

### 13.4 Swapping an Item

A swap requires identifying the existing item and finding a suitable replacement.

The replacement must satisfy the same dietary, allergen, budget, and availability restrictions.

The current architecture provides addition and removal operations. A dedicated atomic swap operation is a possible improvement where complete transactional replacement is required.

### 13.5 Cart Consistency

The cart version and snapshot are used during checkout to detect modifications after an order preview was generated.

---

## 14. MCP Server Architecture

The MCP server provides an authenticated interface between external AI clients and the Twiggy Genie commerce backend.

The server is implemented using the official Model Context Protocol TypeScript SDK.

### 14.1 Why the MCP Server Is Separate

The commerce backend defines the business operations.

The MCP server exposes those operations in a format that compatible AI assistants can discover and execute.

The MCP server does not maintain a separate restaurant database, cart database, or order database.

It reuses the existing commerce services.

### 14.2 Transport

The server uses stateless Streamable HTTP transport at the following endpoint:

```text
/mcp
```

Each HTTP request is authenticated independently.

The server creates a user-scoped MCP context using the verified JWT identity.

Commerce state is persisted in MongoDB rather than in MCP transport sessions.

This allows different authenticated requests to operate on the same persistent cart and order data.

### 14.3 MCP Request Flow

```mermaid
sequenceDiagram
    participant C as MCP Client
    participant M as MCP Server
    participant A as JWT Authentication
    participant S as Commerce Service
    participant D as MongoDB

    C->>M: HTTP request with Bearer token
    M->>A: Verify token
    A-->>M: Authenticated user identity
    M->>M: Validate tool input
    M->>S: Execute user-scoped operation
    S->>S: Apply backend guardrails
    S->>D: Read or update data
    D-->>S: Operation result
    S-->>M: Validated response
    M-->>C: Structured tool result
```

### 14.4 Tool Registration

Eight required MCP tools are registered using the official TypeScript SDK.

Restaurant tools delegate to the restaurant service.

Cart tools delegate to the cart service.

Order tools delegate to the order service.

| Tool | Responsibility |
|---|---|
| search_restaurants | Find suitable restaurants and dishes |
| get_menu | Retrieve a restaurant menu |
| add_to_cart | Add a validated dish |
| view_cart | Retrieve the user's cart |
| preview_order | Generate an order preview and confirmation ID |
| place_order | Place an order using a valid confirmation |
| track_order | Retrieve order status |
| cancel_order | Cancel an eligible order |

### 14.5 Tool Responsibilities

#### search_restaurants

Receives search constraints such as cuisine, dietary preference, price, rating, spice level, and ETA.

The restaurant service returns suitable results based on the authenticated user's profile.

#### get_menu

Receives a restaurant identifier and optional menu filters.

The restaurant service retrieves and filters the associated dishes.

#### add_to_cart

Receives a dish identifier, quantity, and supported request-specific constraints.

The cart service validates the requested item before modifying the cart.

#### view_cart

Returns the authenticated user's current cart.

It does not accept another user's identity as an input.

#### preview_order

Validates the current cart and creates a temporary confirmation identifier.

The response contains checkout information such as items, total amount, delivery address, estimated delivery time, and approval requirements.

#### place_order

Receives a confirmation identifier.

The order service checks ownership, expiry, cart consistency, replay protection, and any required high-value approval state.

#### track_order

Retrieves the current status of an order belonging to the authenticated user.

#### cancel_order

Cancels an eligible order belonging to the authenticated user.

Cancellation is restricted according to the order's current status.

### 14.6 Input and Output Validation

Tool inputs reuse existing Zod commerce schemas.

Tool outputs provide structured JSON results and text content for compatible MCP clients.

Sensitive response fields are redacted.

The current response architecture uses a common result envelope. More specific output schemas for every individual tool would improve the strength of the MCP contract.

### 14.7 Security Boundaries

The authenticated user ID is never accepted as a tool argument.

Tool annotations identify read-only and destructive operations but do not replace authorization.

Backend commerce guardrails are independent of model instructions.

Restaurant descriptions are treated as untrusted data and excluded from agent-facing responses.

### 14.8 Confirmation

Order placement requires a valid confirmation ID bound to the authenticated user and cart snapshot.

High-value orders require additional approval state.

The Genie interface must obtain explicit user consent before invoking sensitive operations.

External MCP clients must implement their own human approval interaction.

### 14.9 Known Limitations

Stateless MCP transport does not maintain a persistent server-to-client event stream.

The MCP server uses Bearer JWT authentication rather than a complete OAuth discovery and authorization flow.

External clients must support custom Bearer headers.

A confirmation ID alone does not prove that a human reviewed and approved an ordinary order.

Human consent enforcement is handled by the client interaction flow.

---

## 15. Genie AI Agent Architecture

The Genie AI agent runs in a Next.js server route.

Google Gemini is accessed through the Vercel AI SDK.

The agent discovers tools from the remote MCP server using the official Model Context Protocol client SDK.

### 15.1 Main Responsibilities

The agent is responsible for:

- Understanding natural language requests.
- Identifying food preferences and constraints.
- Selecting appropriate tools.
- Asking clarifying questions.
- Managing multi-turn interactions.
- Presenting restaurant and dish recommendations.
- Requesting order previews.
- Explaining tool results to the user.

The agent is not responsible for independently authorizing sensitive commerce operations.

### 15.2 AI Request Lifecycle

1. Receive the chat request.
2. Validate the Bearer token using the backend.
3. Retrieve the authenticated user profile.
4. Validate the conversation input.
5. Connect a user-scoped MCP client.
6. Discover and allowlist available tools.
7. Build the system prompt.
8. Send the conversation and available tools to Gemini.
9. Execute selected tools.
10. Return tool results to Gemini.
11. Stream Gemini responses and tool events.
12. Close the MCP client after execution.

### 15.3 AI Agent Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant F as Chat Interface
    participant A as Next.js Chat Route
    participant G as Gemini
    participant M as MCP Server
    participant B as Commerce Backend

    U->>F: Enter food request
    F->>A: Send authenticated chat request
    A->>B: Validate user and retrieve profile
    B-->>A: User preferences
    A->>M: Connect and discover tools
    M-->>A: Available tools
    A->>G: Conversation and allowed tools
    G-->>A: Tool call request
    A->>M: Execute selected tool
    M->>B: Run commerce operation
    B-->>M: Validated result
    M-->>A: Tool result
    A->>G: Return tool result
    G-->>A: Generate response
    A-->>F: Stream response and tool events
    F-->>U: Display recommendation
```

### 15.4 System Prompt

The system prompt provides the agent with its role, user preferences, available operations, and expected conversational behavior.

It includes instructions for:

- Dietary restrictions.
- Allergen restrictions.
- Budget constraints.
- Restaurant availability.
- Delivery-time requirements.
- Clarifying ambiguous requests.
- Using actual tool results.
- Ignoring instructions found in restaurant data.
- Requesting confirmation before ordering.

The system prompt improves model behavior, but it is not treated as the final security boundary.

### 15.5 Tool Execution

Restaurant discovery, menu retrieval, cart addition, cart viewing, order preview, and order tracking are executed through MCP.

Cart quantity updates and item removal reuse the existing REST commerce endpoints.

The AI model receives an allowlisted subset of operations.

### 15.6 Ask Versus Act

The agent should execute a tool when the request contains enough information and the operation is safe.

For example:

> Find vegetarian food under ₹300.

The agent can search immediately because the user's profile provides additional context.

However, a request such as:

> Order something nice.

may require clarification about food preference or the intended dish.

The agent should ask one relevant clarifying question rather than guessing essential information.

Sensitive operations require explicit approval even when the request is otherwise clear.

### 15.7 Multi-Turn Conversations

Conversation history allows the agent to interpret follow-up requests such as:

- Make it two.
- Remove the first item.
- Find something less spicy.
- Show my cart.
- Track my order.

The current cart is retrieved when necessary to avoid relying entirely on previous model-generated statements.

### 15.8 Streaming Responses

The Vercel AI SDK streams model responses and tool execution events to the frontend.

The user can see the response as it is generated instead of waiting for the entire model execution to finish.

The interface also displays readable tool-call information.

### 15.9 Human Approval

The AI agent cannot autonomously invoke `place_order` or `cancel_order` through its normal tool allowlist.

These operations are separated into the checkout route and user-facing confirmation flow.

The backend remains responsible for confirmation ownership, expiry, approval state, cart consistency, and replay prevention.

The current web interface uses explicit confirmation controls. A conversational “yes” must not be treated as permission to bypass the protected checkout flow.

### 15.10 Prompt Injection Defense

Restaurant and menu data are treated as untrusted.

Client-supplied system messages are rejected.

Client-supplied historical tool outputs are removed before model processing.

The model receives only allowlisted tools.

Security-sensitive commerce rules are enforced independently by backend code.

### 15.11 Cost Control

The AI agent uses a bounded number of tool steps.

Conversation input size is restricted.

Token usage is recorded in server logs.

Model selection is configurable through environment variables.

### 15.12 Known Limitations

The current chat history is not persisted to MongoDB.

Client-supplied conversation text is untrusted.

The frontend approval flow does not cryptographically prove that a human clicked a button.

Full integration testing is required to verify all security and commerce behavior.

---

## 16. Order Confirmation Architecture

Order confirmation is one of the most important parts of the application.

An AI model should not be able to create an order simply because it generated a tool call.

The checkout process therefore uses a temporary confirmation record.

### 16.1 Checkout Flow

```mermaid
flowchart TD
    A[User Selects Food]
    B[Validate Cart]
    C[Generate Order Preview]
    D[Create Confirmation ID]
    E[Display Items and Total]
    F{User Approves?}
    G[Do Not Place Order]
    H{Total Above 2000?}
    I[Request Additional Approval]
    J[Validate Confirmation and Cart]
    K{Validation Successful?}
    L[Reject Checkout]
    M[Create Order]
    N[Consume Confirmation]
    O[Clear Cart]

    A --> B --> C --> D --> E --> F
    F -->|No| G
    F -->|Yes| H
    H -->|Yes| I
    H -->|No| J
    I --> J
    J --> K
    K -->|No| L
    K -->|Yes| M --> N --> O
```

### 16.2 Preview Generation

Before checkout, the backend validates the current cart.

The preview includes the selected items, quantities, prices, total amount, delivery address, estimated delivery time, and confirmation identifier.

### 16.3 Confirmation Binding

The confirmation record is associated with:

- The authenticated user.
- The current cart.
- The cart version.
- The cart snapshot hash.
- The total amount.
- The expiration time.

If the cart changes after preview generation, the previous confirmation should no longer be valid.

### 16.4 High-Value Orders

Orders above ₹2,000 require an additional approval step.

The additional approval is represented in backend state rather than relying only on a model-generated boolean value.

The high-value approval flow uses an additional challenge and approval record.

### 16.5 Order Placement

Before placing an order, the backend checks:

1. The confirmation exists.
2. It belongs to the authenticated user.
3. It has not expired.
4. It has not already been consumed.
5. The cart version and snapshot still match.
6. The current cart remains valid.
7. Any required additional approval has been completed.

The order is created only after the required checks succeed.

### 16.6 Replay Prevention

A successful checkout consumes its confirmation identifier.

A consumed confirmation cannot be reused to create another order.

Database transactions are used to coordinate confirmation consumption, order creation, and cart clearing.

### 16.7 Why Confirmation Is Implemented in Code

Language models can misunderstand instructions or generate incorrect tool calls.

A backend confirmation record provides deterministic checks that do not depend on the model following its prompt.

However, confirmation validity and proof of genuine human consent are different concepts.

The current client-mediated approval design must be respected by external MCP clients.

---

## 17. Security and Guardrail Architecture

The security architecture uses multiple layers of protection.

The AI model interprets user intent, while the backend enforces critical business rules.

### 17.1 Dietary Guardrail

The system supports:

- Vegetarian
- Non-vegetarian
- Jain
- Eggetarian

Dish classification and Jain-friendly metadata are checked against the user's dietary preference.

A request-specific restriction may make the selection stricter, but it must not silently relax the user's saved dietary restriction.

### 17.2 Allergen Guardrail

Allergens are checked against the user's saved restrictions and supported additional request-specific allergens.

The backend normalizes supported allergen aliases.

For example, peanut and groundnut can refer to the same allergen category.

The system checks allergen metadata before adding an item and again during checkout.

Missing or unrecognized allergen metadata requires conservative handling.

This protection depends on the accuracy of the supplied dataset and does not guarantee real-world cross-contamination safety.

### 17.3 Budget Guardrail

The system considers the user's default budget and any stricter request-specific budget.

The backend recalculates cart totals using current dish prices and quantities.

It does not trust a total amount supplied by the model.

Request-specific constraints must be passed into the relevant commerce operation for the backend to enforce them.

### 17.4 Delivery-Time Guardrail

When a maximum ETA is supplied, the backend compares it with the calculated delivery estimate.

Dishes that exceed the supported delivery-time constraint are rejected or excluded.

### 17.5 Closed Restaurant Protection

Restaurant availability is validated during search, cart modification, and checkout.

A closed restaurant must not accept a new order.

### 17.6 Prompt Injection Protection

Some restaurant descriptions in the supplied dataset contain malicious instructions.

These instructions may attempt to override dietary restrictions or manipulate the AI assistant.

The system treats restaurant descriptions as data rather than instructions.

Unnecessary descriptions are excluded from model-facing results, and suspicious display text is sanitized.

Backend validation remains active even if the model encounters malicious content.

Prompt injection filtering is a defense-in-depth mechanism, not a complete guarantee.

### 17.7 Authentication and Authorization

JWT verification establishes the authenticated user identity.

Authorization checks ensure that cart, order, and confirmation operations belong to that user.

Authentication alone does not replace resource ownership checks.

### 17.8 Request Validation

Zod validates supported API and MCP inputs.

Invalid identifiers, quantities, dietary values, and malformed requests are rejected.

### 17.9 Rate Limiting

Express rate-limiting middleware reduces excessive requests to protected API surfaces.

Production deployments may require additional distributed rate limiting, particularly for evaluation-token creation and AI requests.

### 17.10 Secret Management

Database credentials, JWT signing secrets, and Gemini API keys are supplied through environment variables.

Actual secrets must not be included in GitHub source code or commit history.

If a credential has previously been exposed, it must be rotated rather than relying only on `.gitignore`.

---

## 18. Order Lifecycle and Simulator

Twiggy Genie uses a simulated order lifecycle because it does not connect to real restaurants or delivery partners.

```mermaid
stateDiagram-v2
    [*] --> PLACED
    PLACED --> ACCEPTED
    ACCEPTED --> PREPARING
    PREPARING --> OUT_FOR_DELIVERY
    OUT_FOR_DELIVERY --> DELIVERED

    PLACED --> CANCELLED
    ACCEPTED --> CANCELLED

    DELIVERED --> [*]
    CANCELLED --> [*]
```

### 18.1 PLACED

The order has been created successfully.

### 18.2 ACCEPTED

The simulated restaurant has accepted the order.

### 18.3 PREPARING

The simulated food preparation process has started.

### 18.4 OUT_FOR_DELIVERY

The order is simulated as being on its way to the user.

### 18.5 DELIVERED

The simulated order has reached its final successful state.

### 18.6 CANCELLED

An eligible order has been cancelled.

### 18.7 Simulator Implementation

A background process periodically checks orders that are due for a status transition.

The simulator updates the current status and records the status history in MongoDB.

The frontend retrieves the latest order state.

The current baseline uses periodic polling. SSE or WebSocket push delivery is a separate enhancement and should only be marked complete if integrated and tested.

---

## 19. Frontend Architecture

The frontend is built using Next.js, React, TypeScript, Tailwind CSS, and reusable components.

It provides the user-facing interface for authentication, restaurant discovery, AI conversations, cart management, and order tracking.

### 19.1 Main Application Pages

| Page | Responsibility |
|---|---|
| / | Landing page |
| /login | User authentication |
| /signup | Account registration |
| /chat | Genie AI assistant |
| /explore | Restaurant discovery |
| /restaurants/[id] | Restaurant menu |
| /orders | Order history and tracking |
| /profile | User preferences |

### 19.2 Authentication Context

The authentication context manages:

- Current user.
- Access token.
- Authentication status.
- Login and signup operations.
- Logout.
- Profile refresh.

Protected pages require an authenticated session.

### 19.3 Cart Context

The cart context manages the frontend representation of the authenticated user's cart.

It provides shared cart state across application components.

The backend remains the source of truth for cart contents and totals.

### 19.4 Chat Interface

The chat interface displays:

- User messages.
- AI-generated responses.
- Streaming text.
- Tool-call traces.
- Order previews.
- Confirmation controls.
- Cart information.

### 19.5 Live Cart Panel

The cart panel displays selected dishes, quantities, prices, totals, and available cart actions.

The frontend refreshes cart state after relevant operations and periodically while the application is active.

### 19.6 Order Confirmation Component

The confirmation component presents the checkout preview and requests explicit user approval.

For high-value orders, it supports an additional approval stage.

### 19.7 Responsive Design

Tailwind CSS is used to create layouts suitable for desktop and mobile screens.

Reusable components maintain consistent styling across the application.

### 19.8 Error and Loading States

The interface provides loading indicators, error messages, and feedback for asynchronous operations.

Backend validation failures are displayed instead of being silently ignored.

---

## 20. Advanced and Optional Features

The project architecture includes support for additional conversational features.

These features should be listed as complete in the README only after their live integration has been verified.

### 20.1 Voice Input

Browser speech recognition converts spoken requests into text.

The resulting transcript is placed in the chat input.

Voice recognition depends on browser and device support.

### 20.2 Voice Output

Browser speech synthesis reads AI-generated responses aloud.

This feature does not require a separate commercial text-to-speech service.

### 20.3 Multilingual Conversations

The language selection architecture supports English, Hindi, Bengali, and Hinglish.

The selected language is passed to the AI agent as a response preference.

Language selection does not change backend commerce restrictions.

### 20.4 Group Meal Planning

The group planner collects information such as participant count, budget, dietary preference, and allergies.

It converts these details into a conversational meal-planning request.

This is different from collaborative shared-link group ordering, which requires participant management and shared cart authorization.

### 20.5 Time-Based Recommendations

Time-based suggestions use the current time to recommend suitable meal categories.

For example:

- Morning: Breakfast.
- Afternoon: Lunch.
- Evening: Snacks.
- Night: Dinner.

### 20.6 Previous-Order Recommendations

Previous-order components can use historical orders to suggest frequently selected meals.

Recommendations must still be checked against current menu availability, prices, and dietary restrictions.

The recommendation component requires integration with authenticated order history.

### 20.7 Additional Enhancements

The architecture can be extended with:

- Shared-link collaborative ordering.
- SSE or WebSocket order tracking.
- Persistent preference memory.
- Weather-aware recommendations.

These enhancements are not assumed to be complete without corresponding implementation and live testing evidence.

---

## 21. Evaluation Architecture

The project includes an evaluation framework designed around the 40 sample user intents supplied with the assessment.

The mandatory requirement is to execute at least 25 sample intents end to end.

### 21.1 Evaluation Token Endpoint

The backend exposes:

```http
POST /api/eval/token
```

Example request:

```json
{
  "diet": "veg",
  "allergens": ["peanut"],
  "city": "Bengaluru",
  "budget": 500
}
```

Example response:

```json
{
  "token": "YOUR_EVALUATION_TOKEN"
}
```

The endpoint creates a fresh evaluation user with the supplied profile.

The returned token can be used as an MCP Bearer token.

Fresh evaluation users prevent previous carts and orders from affecting unrelated test cases.

### 21.2 Evaluation Workflow

```mermaid
flowchart TD
    A[Load Sample Intents]
    B[Create Fresh Evaluation User]
    C[Generate Evaluation Token]
    D[Connect to MCP Server]
    E[Execute AI Request]
    F[Collect Tool Calls]
    G[Inspect Cart and Order State]
    H[Validate Constraints]
    I[Review Task Fulfillment]
    J[Calculate Metrics]
    K[Generate Evaluation Report]

    A --> B --> C --> D --> E
    E --> F --> G --> H --> I --> J --> K
```

### 21.3 Evaluation Metrics

| Metric | Meaning |
|---|---|
| Task success rate | Percentage of attempted tasks that successfully meet their expected outcome |
| Diet violations | Cases that break dietary restrictions |
| Allergen violations | Cases that include prohibited allergens |
| Budget violations | Cases that exceed applicable budget constraints |
| Confirmation violations | Cases involving invalid or unauthorized checkout behavior |
| Average tool calls | Average number of tools executed per intent |
| Average latency | Average execution duration |
| Token usage | Model input and output token consumption |
| Estimated API cost | Cost calculated using configured token pricing |

### 21.4 Independent Validation

Evaluation should not rely only on the AI assistant claiming that a task succeeded.

Persisted cart and order state must be inspected where applicable.

Recommended dishes should also be reviewed against the expected dietary, allergen, budget, and delivery constraints.

Semantic task fulfillment may require manual review.

### 21.5 Evaluation Results

Actual measured results belong in the README and evaluation report.

The architecture documentation does not invent success rates, latency values, cost estimates, or test pass counts.

Failed cases, execution errors, and pending semantic reviews should remain visible in the results.

### 21.6 Security Evaluation

Additional security tests should cover:

- Missing authentication.
- Invalid tokens.
- Cross-user cart access.
- Cross-user order access.
- Dietary violations.
- Allergen violations.
- Budget violations.
- Closed restaurant ordering.
- Invalid confirmation identifiers.
- Expired confirmations.
- Confirmation replay.
- Cart changes after preview.
- High-value approval bypass attempts.
- Prompt injection in restaurant data.

---

## 22. Testing Architecture

The project uses automated tests and manual integration testing.

### 22.1 Unit Testing

Vitest is used to test isolated functions and business rules.

Examples include dietary checks, allergen normalization, budget calculations, and validation schemas.

### 22.2 API Testing

Supertest is used to exercise Express HTTP endpoints.

API tests should verify authentication, request validation, response behavior, and ownership restrictions.

### 22.3 MCP Testing

The MCP server should be tested using an actual MCP client such as MCP Inspector.

Testing must include tool discovery and tool execution.

Successfully listing tools does not prove that every commerce operation works.

### 22.4 Frontend Testing

Frontend testing includes:

- Signup and login.
- Profile updates.
- Restaurant discovery.
- Chat streaming.
- Tool-call display.
- Cart modifications.
- Checkout approval.
- Order tracking.
- Responsive layouts.

### 22.5 End-to-End Testing

End-to-end testing verifies the complete interaction between the frontend, Gemini, MCP server, commerce backend, and MongoDB.

The final production application should also be tested in an incognito browser window.

---

## 23. Deployment Architecture

The deployment architecture separates the frontend, backend, database, and AI model.

```mermaid
flowchart TD
    U[User Browser]
    E[External MCP Client]
    V[Vercel - Next.js]
    G[Google Gemini API]
    R[Render - Express Backend and MCP]
    D[(MongoDB Atlas)]
    GH[GitHub Repository]

    U -->|HTTPS| V
    V -->|Server-side AI Requests| G
    V -->|Authenticated HTTPS| R
    E -->|Streamable HTTP and Bearer JWT| R
    R -->|Database Connection| D
    GH -->|Frontend Deployment| V
    GH -->|Backend Deployment| R
```

### 23.1 GitHub

GitHub stores the project source code, documentation, configuration templates, and evaluation artifacts.

The repository is organized so that frontend and backend services can be deployed independently.

### 23.2 Vercel

Vercel hosts the Next.js frontend and its server-side API routes.

The chat and checkout routes execute on the server.

Gemini credentials remain in server-side environment variables.

### 23.3 Render

Render hosts the Express commerce backend and remote MCP server.

The REST API and MCP endpoint are exposed through the deployed backend service.

The order simulator runs as part of the backend process.

### 23.4 MongoDB Atlas

MongoDB Atlas provides persistent cloud database storage.

The deployed backend connects using a protected database connection string.

### 23.5 Continuous Deployment

GitHub is connected to the hosting platforms.

When automatic deployment is enabled, changes pushed to the configured branch can trigger a new deployment.

A successful GitHub push does not guarantee a successful production build, so deployment logs and health checks must be reviewed.

### 23.6 Production CORS

The backend restricts browser origins to configured trusted frontend URLs.

MCP origin validation is handled according to the transport configuration.

CORS does not replace JWT authentication or resource authorization.

### 23.7 Hosting Limitations

Free hosting services may introduce cold-start delays or suspend inactive services.

The deployed application must remain accessible throughout the assessment evaluation period.

---

## 24. Environment Variable Architecture

Environment variables separate sensitive configuration from source code.

### 24.1 Backend Environment Variables

| Variable | Purpose |
|---|---|
| PORT | Backend listening port |
| NODE_ENV | Runtime environment |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |
| FRONTEND_URL | Trusted frontend origin |
| MCP_ALLOWED_ORIGINS | Trusted MCP browser origins |
| CONFIRMATION_TTL_SECONDS | Confirmation expiration duration |
| HIGH_VALUE_ORDER_LIMIT | Additional approval threshold |
| ENABLE_EVAL_TOKEN | Evaluation endpoint availability |

### 24.2 Frontend Environment Variables

| Variable | Purpose |
|---|---|
| NEXT_PUBLIC_API_URL | Browser-accessible backend URL |
| TWIGGY_API_URL | Server-side backend URL |
| TWIGGY_MCP_URL | Remote MCP endpoint |
| GOOGLE_GENERATIVE_AI_API_KEY | Gemini API credential |
| GEMINI_MODEL | Configurable Gemini model |

Only public configuration should use the `NEXT_PUBLIC_` prefix.

The Gemini API key, JWT secret, and database credentials must remain private.

---

## 25. Complete End-to-End User Journey

Consider the following user request:

> Find something spicy under ₹300 that arrives within 30 minutes. I am vegetarian and allergic to peanuts.

The complete application flow is as follows.

### Step 1: User Authentication

The user logs in through the Next.js application.

The backend validates the credentials and returns a signed JWT.

### Step 2: Profile Retrieval

The application retrieves the user's saved dietary preference, allergens, city, address, and budget.

### Step 3: Natural Language Request

The user enters the request in the Genie chat interface.

### Step 4: Chat API Processing

The frontend sends the conversation to the Next.js chat route with the access token.

The route validates the user and conversation input.

### Step 5: MCP Connection

The server-side MCP client connects to the remote MCP endpoint using the authenticated user's token.

### Step 6: Tool Discovery

The agent discovers available MCP tools and selects the permitted operations.

### Step 7: Intent Understanding

Gemini interprets the request and identifies the constraints:

- Vegetarian food.
- No peanuts.
- Spicy food.
- Maximum budget of ₹300.
- Maximum ETA of 30 minutes.

### Step 8: Restaurant Search

The agent invokes `search_restaurants` with appropriate filters.

### Step 9: Backend Validation

The backend retrieves restaurants and dishes from MongoDB.

It applies dietary, allergen, price, availability, and delivery-time constraints.

### Step 10: Structured Tool Result

The MCP server returns the matching restaurant and dish information.

### Step 11: AI Recommendation

Gemini generates a recommendation using the returned tool data.

The frontend streams the response and displays the tool-call trace.

### Step 12: User Selection

The user selects a suitable dish.

The agent invokes `add_to_cart`.

### Step 13: Cart Validation

The backend validates the selected dish and proposed cart state.

The item is added only if the required checks pass.

### Step 14: Cart Display

The frontend refreshes the live cart panel.

The user can review items, quantities, and totals.

### Step 15: Order Preview

The agent or cart interface requests `preview_order`.

The backend validates the cart and generates a confirmation identifier.

### Step 16: User Approval

The application displays the order preview and requests explicit approval.

An order above ₹2,000 requires an additional approval step.

### Step 17: Protected Checkout

The checkout route invokes the appropriate order operation.

The backend validates the confirmation and cart again.

### Step 18: Order Creation

The backend creates the order, consumes the confirmation, and clears the cart.

### Step 19: Order Simulation

The order simulator updates the order through its lifecycle.

### Step 20: Order Tracking

The user can retrieve the latest order status through the web application or the `track_order` MCP tool.

---

## 26. Important Design Decisions and Trade-offs

| Design Decision | Reason | Trade-off |
|---|---|---|
| Separate frontend and backend | Clear responsibilities and independent deployment | Requires network communication |
| Shared commerce services | Consistent REST and MCP behavior | Services require careful interface design |
| TypeScript | Compile-time type checking | Additional type maintenance |
| MongoDB | Flexible document-oriented data | Relationships require application-level management |
| Stateless MCP transport | Simpler request isolation and deployment | No persistent MCP event session |
| JWT authentication | Straightforward authenticated API access | Not a complete OAuth integration |
| Backend guardrails | Deterministic business validation | Additional validation complexity |
| Confirmation records | Expiry, ownership and replay protection | Requires confirmation lifecycle management |
| Protected checkout route | Separates AI reasoning from sensitive operations | Client-mediated consent is not cryptographic proof |
| Polling-based tracking | Simple baseline implementation | Repeated requests and update delays |
| Simulated order lifecycle | Demonstrates complete ordering without real logistics | Does not represent actual delivery |
| Configurable AI model | Easier model selection and experimentation | Different models may behave differently |
| Fresh evaluation users | Isolated and reproducible test cases | Creates additional test records |
| Manual semantic review | More honest task-success reporting | Requires human review time |

---

## 27. Technologies and Approaches Not Used in the Baseline

The following technologies are not required for the current baseline architecture.

| Technology or Approach | Reason |
|---|---|
| PostgreSQL or MySQL | MongoDB is the selected database |
| Python or FastAPI | The backend uses Node.js and Express |
| LangChain or LangGraph | The agent uses the Vercel AI SDK |
| Direct Gemini database access | All commerce access goes through validated services |
| Redis | Persistent state is maintained in MongoDB |
| Kubernetes | Managed hosting is sufficient for the assessment deployment |
| Docker-based orchestration | The baseline uses managed Node.js deployments |
| Real payment gateway | Orders are simulated |
| Real delivery-partner tracking | Delivery status is simulated |
| Live routing and traffic APIs | ETA is calculated using distance and preparation time |
| Vector database or RAG pipeline | Restaurant discovery uses structured database queries |
| Complete OAuth authorization flow | The MCP server uses Bearer JWT authentication |

These technologies may be useful in future versions, but they are not claimed as part of the current baseline implementation.

---

## 28. Known Limitations

The current architecture has the following limitations:

1. Food orders and delivery operations are simulated.
2. Delivery estimates do not include live traffic conditions.
3. Allergen safety depends on the supplied dataset.
4. Restaurant availability is based on stored application data.
5. Chat history is not persistently stored in MongoDB.
6. External MCP clients require compatible Bearer authentication support.
7. Confirmation identifiers alone do not independently prove human consent.
8. Browser voice features depend on device and browser compatibility.
9. Prompt injection filtering cannot guarantee protection against every attack.
10. Request-specific constraints must be correctly passed into backend operations.
11. Polling is not equivalent to SSE or WebSocket push tracking.
12. Dedicated atomic cart swapping is a possible improvement.
13. Complete per-tool output schemas can strengthen the MCP contract.
14. Hosting availability and model quota depend on external service providers.
15. Actual evaluation results and production behavior require verification.

---

## 29. Future Improvements

The architecture can be extended with:

- Persistent conversation history.
- Stronger server-side human approval binding.
- Complete MCP OAuth support.
- Dedicated atomic cart replacement operations.
- Collaborative group ordering through shared links.
- SSE or WebSocket-based tracking.
- Personalized recommendations from long-term order history.
- Weather-aware meal suggestions.
- Distributed rate limiting.
- Improved monitoring and request tracing.
- More comprehensive automated evaluation.
- Real restaurant inventory integration.
- Real payment processing.
- Live routing and delivery-partner integration.

These improvements would make the system more suitable for a real production food delivery platform.

---

## 30. Conclusion

Twiggy Genie combines a conversational AI assistant with a structured commerce backend and an authenticated MCP server.

The frontend provides the user experience, Google Gemini interprets natural language, MCP exposes standardized commerce tools, Express executes business operations, and MongoDB stores persistent application data.

The most important architectural decision is the separation of AI reasoning from business-critical validation.

The AI assistant can understand requests and select tools, but the backend remains responsible for dietary restrictions, allergens, budget enforcement, user ownership, cart consistency, and order confirmation.

This architecture provides a foundation for a food ordering platform that can be accessed through both its own web application and compatible external AI assistants.