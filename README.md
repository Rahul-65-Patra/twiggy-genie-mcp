# 🍽️ Twiggy Genie

### AI-Powered Food Ordering through Model Context Protocol (MCP)

Built for **India AI Open 2026 | AccioJob | AI Engineer – Round 2**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-Streamable_HTTP-7C3AED?style=for-the-badge)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**[Live Demo](https://twiggy-genie-ruddy-five.vercel.app/) | [Source Code](https://github.com/Rahul-65-Patra/twiggy-genie-mcp) | [Architecture](./ARCHITECTURE.md)**

---

## Overview

Twiggy Genie is a conversational food ordering platform that connects AI assistants to a shared commerce backend through MCP.

Users can discover restaurants, search for suitable dishes, manage their carts, and confirm simulated orders using natural language. Dietary restrictions, allergens, budgets, and order confirmation rules are enforced by backend code rather than relying solely on AI instructions.

> "Find something spicy under ₹300 that arrives within 30 minutes. I'm vegetarian and allergic to peanuts."

| Restaurants | Dishes | Cities | MCP Tools | Sample Intents |
|:---:|:---:|:---:|:---:|:---:|
| 120 | 3,000 | 6 | 8 | 40 |

## Live Deployment

| Service | Link |
|---|---|
| Frontend | [Open Twiggy Genie](https://twiggy-genie-ruddy-five.vercel.app/) |
| Commerce API | [Backend Server](https://twiggy-genie-backend-7jgq.onrender.com) |
| MCP Server | [MCP Endpoint](https://twiggy-genie-backend-7jgq.onrender.com/mcp) |
| Health Check | [API Health](https://twiggy-genie-backend-7jgq.onrender.com/api/health) |
| GitHub | [Repository](https://github.com/Rahul-65-Patra/twiggy-genie-mcp) |

---

## Application Preview

### Responsive Design Showcase

<p align="center">
  <a href="https://twiggy-genie-ruddy-five.vercel.app/">
    <img src="./docs/screenshots/responsive-preview.png" alt="Twiggy Genie desktop, laptop, tablet and mobile previews" width="100%" />
  </a>
</p>

<p align="center">
  Desktop · Laptop · Tablet · Mobile<br />
  <a href="https://twiggy-genie-ruddy-five.vercel.app/">Explore the live application</a>
</p>


### Landing Page

![Landing Page](./docs/screenshots/01-home.png)

### Genie AI Assistant and Live Cart

![AI Assistant](./docs/screenshots/02-genie-chat.png)

### Restaurant Discovery and Menu

![Restaurant Discovery](./docs/screenshots/03-restaurants.png)

### Secure Checkout and Order Confirmation

![Order Confirmation](./docs/screenshots/04-checkout.png)

### Order Tracking

![Order Tracking](./docs/screenshots/05-orders.png)

### MCP Inspector

![MCP Inspector](./docs/screenshots/06-mcp-inspector.png)

Hosted MCP Inspector verification: protocol 2025-11-25, eight tools discovered, and a successful restaurant search returning five records out of 18 matches.

---

## Key Features

| Module | Functionality |
|---|---|
| Authentication | Signup, login, JWT, user-specific profiles |
| AI Assistant | Natural language ordering, streaming, multi-turn conversations |
| Restaurant Discovery | Cuisine, price, diet, spice, rating and ETA filters |
| Shopping Cart | Add, update, remove and validate items |
| MCP Integration | Eight authenticated commerce tools |
| Secure Checkout | Expiring confirmation IDs and additional high-value approval |
| Guardrails | Diet, allergen, budget and restaurant availability checks |
| Order Tracking | Simulated delivery lifecycle and cancellation |
| Evaluation | Sample-intent runner and constraint validation |

See [Feature Status](#feature-status) for implementation and verification details.

---

## System Architecture

```mermaid
flowchart TB
    U["User / Browser"]
    E["External AI Client"]

    subgraph FE["Frontend - Vercel"]
        UI["Next.js + React + Tailwind CSS"]
        CHAT["Genie Chat API"]
        CHECKOUT["Protected Checkout API"]
        CART["Live Cart and User Interface"]
    end

    AI["Google Gemini"]

    subgraph BE["Backend - Render"]
        REST["Express REST API"]
        MCP["MCP Streamable HTTP"]
        AUTH["JWT Authentication"]
        SERVICES["Shared Commerce Services"]
        GUARDS["Backend Guardrails"]
        SIM["Order Status Simulator"]
    end

    DB[("MongoDB Atlas")]

    U --> UI
    UI --> CHAT
    UI --> CHECKOUT
    UI --> CART
    CART --> REST
    CHAT <--> AI
    CHAT <--> MCP
    CHECKOUT --> REST
    CHECKOUT --> MCP
    E <--> MCP
    REST --> AUTH
    MCP --> AUTH
    AUTH --> SERVICES
    SERVICES --> GUARDS
    GUARDS <--> DB
    SIM <--> DB

    style FE fill:#eff6ff,stroke:#2563eb,color:#172554
    style BE fill:#fff7ed,stroke:#ea580c,color:#431407
    style DB fill:#dcfce7,stroke:#16a34a,color:#14532d
    style AI fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
```

The REST API and MCP server share the same commerce services, ensuring that business rules remain consistent across web and external AI clients.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| UI Components | Lucide React, React Markdown, Sonner |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Artificial Intelligence | Google Gemini, Vercel AI SDK |
| MCP | Official TypeScript SDK, Streamable HTTP |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| Security | Helmet, CORS, Express Rate Limit |
| Testing | Vitest, Supertest, MCP Inspector |
| Deployment | Vercel, Render, GitHub |

---

## Project Structure

```text
twiggy-genie/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment and database
│   │   ├── controllers/     # REST request handlers
│   │   ├── guards/          # Commerce safety rules
│   │   ├── middleware/      # Auth and error handling
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API endpoints
│   │   ├── schemas/         # Zod validation
│   │   ├── services/        # Shared business logic
│   │   ├── mcp/             # MCP server and tools
│   │   ├── scripts/         # Dataset seeding
│   │   ├── utils/           # Shared utilities
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── .env.example
│
├── frontend/
│   ├── app/
│   │   ├── api/chat/        # AI streaming route
│   │   ├── api/chat/checkout/ # User-approved checkout
│   │   ├── chat/
│   │   ├── explore/
│   │   ├── restaurants/
│   │   ├── orders/
│   │   ├── profile/
│   │   ├── login/
│   │   └── signup/
│   ├── components/          # Reusable UI components
│   ├── context/             # Authentication and cart state
│   ├── hooks/               # Reusable React hooks
│   ├── lib/ai/              # Agent and MCP client logic
│   └── .env.example
│
├── dataset/
│   ├── restaurants.json
│   ├── dishes.json
│   ├── intents.json
│   └── README.md
│
├── evals/
│   ├── src/                 # Evaluation runner
│   └── results/             # Evaluation reports
│
├── docs/screenshots/
├── README.md
├── ARCHITECTURE.md
└── .gitignore
```

---

## Database Architecture

```mermaid
erDiagram
    USER ||--o| CART : owns
    USER ||--o{ ORDER : places
    USER ||--o{ CONFIRMATION : requests
    RESTAURANT ||--o{ DISH : contains
    CART ||--o{ CART_ITEM : contains
    DISH ||--o{ CART_ITEM : references
    CART ||--o{ CONFIRMATION : snapshots
    ORDER ||--|{ ORDER_ITEM : contains
    CONFIRMATION ||--o| ORDER : authorizes

    USER {
        string email
        string passwordHash
        string city
        string diet
        array allergens
        number budget
        string address
    }

    RESTAURANT {
        string id
        string name
        string cuisine
        string city
        number rating
        boolean is_open
    }

    DISH {
        string id
        string restaurant_id
        string name
        string veg_type
        boolean jain_friendly
        array allergens
        number price
        number prep_minutes
    }

    CART {
        string userId
        number version
        array items
        number budgetLimit
    }

    CART_ITEM {
        string dishId
        number quantity
        number unitPrice
    }

    ORDER {
        string orderId
        string userId
        number total
        string status
        array statusHistory
    }

    ORDER_ITEM {
        string dishId
        number quantity
        number unitPrice
    }

    CONFIRMATION {
        string confirmationId
        string userId
        string cartHash
        datetime expiresAt
        boolean used
    }
```

Cart items and order items are represented as embedded document structures. The diagram shows simplified logical data relationships and illustrative field names rather than an exact physical schema or separate collections for every entity.

---

## How Genie Works

```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js
    participant Agent as Genie Agent
    participant AI as Gemini
    participant MCP as MCP Server
    participant API as Commerce Services
    participant DB as MongoDB

    User->>UI: Enter food request
    UI->>Agent: Authenticated chat request
    Agent->>API: Retrieve user profile
    API-->>Agent: Diet, allergens and budget
    Agent->>MCP: Discover tools
    MCP-->>Agent: Tool schemas
    Agent->>AI: Conversation and tools
    AI-->>Agent: Select search tool
    Agent->>MCP: Execute tool
    MCP->>API: Validate and execute
    API->>DB: Retrieve catalogue data
    DB-->>API: Matching records
    API-->>MCP: Validated results
    MCP-->>Agent: Structured tool output
    Agent->>AI: Provide tool results
    AI-->>Agent: Generate response
    Agent-->>UI: Stream response and tool trace
    UI-->>User: Recommendations and tool trace
```

### Agent Decision Flow

```mermaid
flowchart TD
    A["User Request"] --> B["Load User Profile"]
    B --> C["Understand Intent"]
    C --> D{"Enough Information?"}
    D -->|No| E["Ask One Clarifying Question"]
    E --> A
    D -->|Yes| F{"Requested Operation"}
    F -->|Discover Food| G["Search Restaurants and Menus"]
    F -->|Modify Cart| H["Validate and Update Cart"]
    F -->|Checkout| I["Generate Order Preview"]
    F -->|Track Order| J["Retrieve Order Status"]
    G --> K["Stream Response"]
    H --> K
    J --> K
    I --> L["Wait for Explicit User Approval"]

    style E fill:#fef3c7,stroke:#d97706,color:#78350f
    style L fill:#dcfce7,stroke:#16a34a,color:#14532d
```

Genie uses AI for intent understanding and tool selection. Sensitive order placement and cancellation operations are separated from the autonomous agent toolset.

---

## MCP Server

The MCP server exposes authenticated commerce operations using the official TypeScript SDK and stateless Streamable HTTP transport.

```mermaid
flowchart LR
    A["Genie / External AI Client"]
    B["POST /mcp"]
    C["Verify Bearer JWT"]
    D["User-scoped Context"]
    E["Tool Registry"]
    F["Zod Validation"]
    G["Commerce Services"]
    H[("MongoDB")]

    A --> B --> C --> D --> E --> F --> G --> H
```

### Available Tools

| Tool | Purpose |
|---|---|
| `search_restaurants` | Discover suitable restaurants and dishes |
| `get_menu` | Retrieve restaurant menu |
| `add_to_cart` | Add validated dishes |
| `view_cart` | Retrieve cart and totals |
| `preview_order` | Generate checkout confirmation |
| `place_order` | Place order using a valid confirmation ID |
| `track_order` | Retrieve order status |
| `cancel_order` | Cancel an eligible order |

### Evaluator Access

Create a fresh evaluation user:

```http
POST /api/eval/token
Host: twiggy-genie-backend-7jgq.onrender.com
Content-Type: application/json
```

```json
{
  "diet": "veg",
  "allergens": [],
  "city": "Bengaluru",
  "budget": 1000
}
```

Response:

```json
{
  "token": "JWT_TOKEN"
}
```

Connect using MCP Inspector:

```bash
npx @modelcontextprotocol/inspector
```

| Setting | Value |
|---|---|
| Transport | Streamable HTTP |
| Endpoint | `https://twiggy-genie-backend-7jgq.onrender.com/mcp` |
| Custom header name | `Authorization` |
| Custom header value | `Bearer JWT_TOKEN` |
| Protocol era (tested) | Legacy, 2025-11-25 |
| Suppress Notification Stream (tested setup) | Enabled |

In Inspector, configure the custom header in Server Settings, then connect and list tools. Run `search_restaurants` with `{"diet":"veg","limit":5}`. Never publish the JWT in screenshots or documentation.

For local testing, use `http://localhost:5000/mcp`.

The server requires clients that support custom Bearer authentication headers.

---

## Security and Guardrails

```mermaid
flowchart TD
    A["AI Tool Request"] --> B{"Authenticated?"}
    B -->|No| X["Reject Request"]
    B -->|Yes| C{"Valid Input?"}
    C -->|No| X
    C -->|Yes| D{"Diet Compatible?"}
    D -->|No| X
    D -->|Yes| E{"Allergen Safe?"}
    E -->|No| X
    E -->|Yes| F{"Within Budget?"}
    F -->|No| X
    F -->|Yes| G{"Restaurant Open?"}
    G -->|No| X
    G -->|Yes| H["Execute Commerce Operation"]

    style X fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    style H fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| Guardrail | Implementation |
|---|---|
| User isolation | JWT identity and ownership validation |
| Diet protection | Server-side dietary classification checks |
| Allergen protection | Allergen normalization and conflict detection |
| Budget protection | Backend-calculated cart totals |
| Restaurant availability | Open-status validation |
| Prompt injection | Exclusion of untrusted restaurant descriptions |
| Confirmation | User-bound, expiring confirmation records |
| Replay prevention | Confirmation consumption and cart consistency |
| High-value orders | Additional approval above ₹2,000 |

The diagram summarizes cart validation. Read-only operations and other endpoints apply their relevant checks.

---

## Order Confirmation Flow

```mermaid
flowchart TD
    A["Cart"] --> B["Validate Items and Total"]
    B --> C["Preview Order"]
    C --> D["Generate Confirmation ID"]
    D --> E["Display Checkout Summary"]
    E --> F{"User Approves?"}
    F -->|No| X["Stop Checkout"]
    F -->|Yes| G{"Total Above INR 2000?"}
    G -->|Yes| H["Request Additional Approval"]
    G -->|No| I["Validate Confirmation"]
    H --> Q{"Additional Approval Granted?"}
    Q -->|No| X
    Q -->|Yes| I
    I --> J{"Valid and Unused?"}
    J -->|No| X
    J -->|Yes| K["Create Order"]
    K --> L["Consume Confirmation and Clear Cart"]

    style X fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    style K fill:#dcfce7,stroke:#16a34a,color:#14532d
```

Confirmation identifiers are bound to the authenticated user and cart snapshot. The backend checks expiry, ownership, cart consistency and replay protection.

Human consent is mediated by the client interface. A confirmation ID alone does not independently prove human approval.

## Order Lifecycle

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

The backend simulator periodically updates order status and stores the status history in MongoDB.

Delivery ETA is estimated using preparation time and geographic travel distance.

---

## Commerce API

| Method | Endpoint |
|---|---|
| POST | `/api/auth/signup` |
| POST | `/api/auth/login` |
| GET / PATCH | `/api/auth/profile` |
| GET | `/api/restaurants/search` |
| GET | `/api/restaurants/:restaurantId/menu` |
| GET | `/api/cart` |
| POST | `/api/cart/add` |
| PATCH / DELETE | `/api/cart/items/:dishId` |
| DELETE | `/api/cart/clear` |
| GET | `/api/orders` |
| POST | `/api/orders/preview` |
| POST | `/api/orders/approve` |
| POST | `/api/orders/approve-extra` |
| POST | `/api/orders/place` |
| GET | `/api/orders/:orderId` |
| POST | `/api/orders/:orderId/cancel` |
| POST | `/api/eval/token` |
| GET | `/api/health` |
| POST | `/mcp` |

The frontend additionally provides `/api/chat` and `/api/chat/checkout` through Next.js server routes.

---

## Dataset

The project uses the official India AI Open dataset.

| Resource | Count |
|---|---:|
| Restaurants | 120 |
| Dishes | 3,000 |
| Cities | 6 |
| Evaluation intents | 40 |

**Supported cities:** Bengaluru, Mumbai, Delhi, Hyderabad, Chennai and Pune.

[Download Original Dataset](https://d2ufls9ug2ki79.cloudfront.net/uploaded/1797832421911-twiggy_genie_v1.zip)

---

## Local Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Rahul-65-Patra/twiggy-genie-mcp.git
cd twiggy-genie-mcp
```

### 2. Backend Setup

```bash
cd backend
npm ci
```

Create `.env` from `.env.example`.

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS
FRONTEND_URL=http://localhost:3000
CONFIRMATION_TTL_SECONDS=300
HIGH_VALUE_ORDER_LIMIT=2000
ENABLE_EVAL_TOKEN=true
MCP_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:6274,http://127.0.0.1:6274
```

```bash
npm run seed
npm run build
npm run dev
```

### 3. Frontend Setup

Open a second terminal from the project root.

```bash
cd frontend
npm ci
```

Create `.env.local` from `.env.example`.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
TWIGGY_API_URL=http://localhost:5000
TWIGGY_MCP_URL=http://localhost:5000/mcp
GOOGLE_GENERATIVE_AI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-2.5-flash
```

```bash
npm run dev
```

| Local Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| MCP | http://localhost:5000/mcp |

Never commit actual credentials or environment files.

### Test Access

Evaluators can create a fresh account using the [signup page](https://twiggy-genie-ruddy-five.vercel.app/signup).

Suggested smoke-test profile: Bengaluru, vegetarian, no allergens, ₹1,000 budget. Use separate profiles to test allergen and budget restrictions.

Automated MCP testing uses the evaluation-token endpoint documented above.

---

## Evaluation Framework

```mermaid
flowchart LR
    A["Official Intents"] --> B["Fresh Test User"]
    B --> C["AI Agent"]
    C --> D["MCP Tools"]
    D --> E["Inspect Cart and Orders"]
    E --> F["Validate Constraints"]
    F --> G["Task Review"]
    G --> H["Evaluation Report"]
```

The framework is designed to evaluate task fulfillment, dietary restrictions, allergens, budget compliance, confirmation behavior, latency, tool usage and estimated model cost.

### Run Evaluations

```bash
cd evals
npm ci
npm run build
npm run security
npm run eval
```

Configure the evaluation environment using the supplied `.env.example` before running the scripts.

### Verified Hosted MCP Smoke Test

| Check | Observed result |
|---|---|
| Remote connection | Connected (973 ms) |
| Protocol | 2025-11-25 |
| Tool discovery | 8/8 |
| `search_restaurants` | Successful structured response |
| Search matches | 18 total, 5 returned |
| Test profile | Bengaluru, vegetarian, no allergens, INR 1000 budget |

This smoke test verifies connectivity, discovery and one read-only tool execution. It is not a full evaluation of all eight tools or agent safety.

### Evaluation Results

| Metric | Actual Result |
|---|---|
| Available intents | 40 |
| Intents executed | Pending |
| Successful tasks | Pending |
| Task success rate | Pending |
| Constraint violations | Pending |
| Average tool calls | Pending |
| Average latency | Pending |
| Estimated API cost | Pending |

Reports: `evals/results/`

The direct MCP evaluation runner requires alignment with the production Genie agent before its results can be described as production-agent performance. Semantic task success requires review where automatic validation is insufficient.

No unmeasured evaluation results are claimed.

### Automated Testing

```bash
# Backend
cd backend
npm test
```

```bash
# Frontend, from project root
cd frontend
npm run typecheck
npm test
npm run build
```

---

## Feature Status

| Requirement | Implementation Status |
|---|---|
| M1: Authentication and profiles | Baseline implementation |
| M2: Commerce API and simulator | Baseline implementation |
| M3: Eight authenticated MCP tools | Hosted connection and 8/8 discovery verified; search execution passed; other tool executions not verified here |
| M4: Genie conversational agent | Baseline implementation |
| M5: Code-level guardrails | Baseline implementation |
| M6: Evaluation framework | Actual results pending |
| Streaming and tool-call trace | Baseline implementation |
| Voice input and output | Integration verification required |
| Hinglish and multilingual support | Integration verification required |
| Group meal planning | Prompt-based component |
| Shared-link collaborative ordering | Not confirmed |
| Past-order preference memory | Integration verification required |
| Time-based suggestions | Integration verification required |
| SSE / WebSocket tracking | Not confirmed |
| Weather recommendations | Not confirmed |

Baseline implementation does not imply that all production integration tests have passed.

---

## Deployment Architecture

```mermaid
flowchart LR
    GH["GitHub Repository"]
    V["Vercel - Next.js"]
    R["Render - Express and MCP"]
    M[("MongoDB Atlas")]
    G["Google Gemini API"]
    U["User Browser"]
    E["External MCP Client"]

    GH -->|Deployment| V
    GH -->|Deployment| R
    U -->|HTTPS| V
    V -->|REST and MCP| R
    V -->|AI Requests| G
    E -->|Bearer JWT| R
    R -->|Database Connection| M

    style V fill:#e0e7ff,stroke:#4338ca,color:#312e81
    style R fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    style M fill:#dcfce7,stroke:#16a34a,color:#14532d
```

| Configuration | Backend | Frontend |
|---|---|---|
| Platform | Render | Vercel |
| Root Directory | `backend` | `frontend` |
| Build Command | `npm ci --include=dev && npm run build` | `npm run build` |
| Start Command | `npm start` | Managed by Vercel |
| Secrets | Environment variables | Environment variables |

The application must remain accessible throughout the assessment period.

---

## AI Usage Log

AI assistance was used transparently during project development.

| Area | AI Assistance |
|---|---|
| Planning | Breaking requirements into implementation stages |
| Architecture | System design and data model suggestions |
| Development | Code generation and implementation guidance |
| MCP and AI | Tool registration, orchestration and prompt design |
| Debugging | Database connectivity and validation issues |
| Testing | Test cases and evaluation framework design |
| UI | Component design and responsive styling |
| Documentation | README and architecture drafting |

Developer contributions included local setup, code integration, environment configuration, database seeding, debugging, repository management and deployment.

Generated code requires developer review and testing. Actual verification results are reported separately.

---

## Limitations and Future Improvements

- Orders, payments and delivery are simulated.
- Allergen validation depends on the supplied catalogue metadata.
- Delivery estimates do not include live traffic.
- Persistent conversation memory and atomic cart replacement can be improved.
- External MCP clients require compatible Bearer authentication.
- Human approval is client-mediated.
- Push-based order tracking and shared-link group ordering are potential enhancements.

For detailed implementation decisions, security boundaries and trade-offs, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Developer

**Rahul Patra**

Computer Science and Engineering Graduate  
Chitkara University

[GitHub Profile](https://github.com/Rahul-65-Patra) · [Live Project](https://twiggy-genie-ruddy-five.vercel.app/)

© 2026 Twiggy Genie.
