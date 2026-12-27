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

---

## 🎯 Overview

Twiggy Genie is a conversational food ordering platform that connects AI assistants to a shared commerce backend through MCP.

Users can discover restaurants, search for suitable dishes, manage their carts, and confirm simulated orders using natural language. Dietary restrictions, allergens, budgets, and order confirmation rules are enforced by backend code rather than relying solely on AI instructions.

> "Find something spicy under ₹300 that arrives within 30 minutes. I'm vegetarian and allergic to peanuts."

| Restaurants | Dishes | Cities | MCP Tools | Sample Intents |
|:---:|:---:|:---:|:---:|:---:|
| 120 | 3,000 | 6 | 8 | 40 |

---

## 🌐 Live Deployment

| Service | Link |
|---|---|
| Frontend | [Open Twiggy Genie](https://twiggy-genie-ruddy-five.vercel.app/) |
| Commerce API | [Backend Server](https://twiggy-genie-backend-7jgq.onrender.com) |
| MCP Server | [MCP Endpoint](https://twiggy-genie-backend-7jgq.onrender.com/mcp) |
| Health Check | [API Health](https://twiggy-genie-backend-7jgq.onrender.com/api/health) |
| GitHub | [Repository](https://github.com/Rahul-65-Patra/twiggy-genie-mcp) |

---

## 📸 Application Preview

### Responsive Design Showcase

<p align="center">
  <img src="./docs/screenshots/responsive-desktop.png"
       width="100%" alt="Desktop Preview" />
</p>

<p align="center">
  <img src="./docs/screenshots/responsive-laptop.png"
       width="70%" alt="Laptop Preview" />
  <img src="./docs/screenshots/responsive-mobile.jpeg"
       width="25%" alt="Mobile Preview" />
</p>

<p align="center">
  <b>Desktop · Laptop · Mobile</b>
</p>




### Genie AI Assistant and Live Cart

![AI Assistant](./docs/screenshots/02-genie-chat.png)

<details>
<summary>More application screenshots</summary>

### Restaurant Discovery and Menu

![Restaurant Discovery](./docs/screenshots/03-restaurants.png)

### Secure Checkout and Order Confirmation

![Order Confirmation](./docs/screenshots/04-checkout.png)

### Order Tracking

![Order Tracking](./docs/screenshots/05-orders.png)


</details>

### MCP Inspector

![MCP Inspector](./docs/screenshots/06-mcp-inspector.png)

Hosted MCP Inspector verification: protocol 2025-11-25, eight tools discovered, and a successful restaurant search returning five records out of 18 matches.

---

## ✨ Core Features

| Feature | Description |
|---|---|
| Authentication and Profiles | JWT authentication and personalized user profiles |
| Restaurant Discovery | Restaurant and dish search with advanced filters |
| AI Food Assistant | Natural language food discovery and ordering |
| MCP Integration | Eight authenticated commerce tools using Streamable HTTP |
| Shopping Cart | Add, update, remove and validate cart items |
| Secure Checkout | User-bound confirmation IDs and high-value order approval |
| Dietary Guardrails | Backend-enforced dietary restrictions |
| Allergen Protection | Allergen-aware recommendations and validation |
| Budget Management | Budget-aware recommendations and cart validation |
| Order Tracking | Simulated delivery lifecycle and status history |
| Order Cancellation | Cancellation of eligible orders |
| Evaluation Framework | Intent evaluation and constraint validation |
| Responsive Interface | Desktop, laptop, tablet and mobile layouts |
| Cloud Deployment | Vercel frontend, Render backend and MongoDB Atlas |

---

## 🛠️ Technology Stack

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

## 🏗️ System Architecture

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

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the data model, agent workflow and technical trade-offs.

---

## 🔌 MCP Integration

The remote MCP server uses stateless Streamable HTTP, Bearer JWT authentication and user-scoped commerce services.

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

### Connect an external MCP client

Create a fresh evaluation user using the hosted API:

```bash
curl -X POST https://twiggy-genie-backend-7jgq.onrender.com/api/eval/token \
  -H 'Content-Type: application/json' \
  -d '{"diet":"veg","allergens":[],"city":"Bengaluru","budget":1000}'
```

Copy the returned `token` privately and launch `npx @modelcontextprotocol/inspector`.

| Setting | Value |
|---|---|
| Transport | Streamable HTTP |
| Endpoint | `https://twiggy-genie-backend-7jgq.onrender.com/mcp` |
| Custom header | `Authorization: Bearer JWT_TOKEN` |
| Notification stream | Suppress for stateless POST-only transport, if available |

List tools, then run `search_restaurants` with `{"diet":"veg","limit":5}`.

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

---

## 🛡️ Security & Order Flow

- JWT identity and ownership checks isolate user data.
- Backend validation enforces diet, allergens, budget and restaurant availability.
- Untrusted restaurant descriptions are excluded from agent context.
- Expiring, user-bound confirmation IDs protect checkout against stale carts and replay.
- Orders above ₹2,000 require additional approval.

```mermaid
flowchart LR
    A[Cart] --> B[Validate and preview]
    B --> C{User approves?}
    C -->|No| X[Stop]
    C -->|Yes| D{Above INR 2000?}
    D -->|Yes| E{Extra approval?}
    E -->|No| X
    E -->|Yes| F[Validate confirmation]
    D -->|No| F
    F --> G[Place order]
```

**Order lifecycle:** `PLACED → ACCEPTED → PREPARING → OUT_FOR_DELIVERY → DELIVERED`.

Human consent is client-mediated; a confirmation ID alone does not prove human approval. Orders and delivery are simulated.

---

<details>
<summary>📡 REST API reference</summary>

### REST API Reference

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

</details>

---

## 📦 Dataset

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

## 🚀 Local Setup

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

## 🧪 Testing & Evaluation

The evaluation framework uses 40 supplied intents and checks task fulfillment, diet, allergens, budget, confirmation behavior, tool usage, latency and estimated cost.

From the repository root, configure the evaluation environment using `evals/.env.example`:

```bash
cd evals
npm ci
npm run build
npm run security
npm run eval
```

Reports: `evals/results/`. Full evaluation metrics are pending; the hosted MCP smoke test above is not an end-to-end agent evaluation. The direct runner requires alignment with the production agent and semantic review where automated checks are insufficient.

Run backend tests with `npm test` from `backend/`. Build the frontend with `npm run build` from `frontend/`.

---

## 🤖 AI Usage & Limitations

AI assisted with planning, code generation, debugging, UI design, tests and documentation. Developer work included integration, configuration, seeding, debugging and deployment.

Allergen checks depend on catalogue metadata, ETA excludes live traffic, and external MCP clients need compatible Bearer authentication. See [ARCHITECTURE.md](./ARCHITECTURE.md) for further limitations and design decisions.

---

## 👨‍💻 Developer

**Rahul Patra**

[GitHub Profile](https://github.com/Rahul-65-Patra) · [Live Project](https://twiggy-genie-ruddy-five.vercel.app/)

© 2026 Twiggy Genie.
