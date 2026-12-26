# Twiggy Genie

AI-powered food ordering through the Model Context
Protocol (MCP).

## Live Demo

- Web App: YOUR_VERCEL_URL
- Commerce API: YOUR_RENDER_URL
- MCP Endpoint: YOUR_RENDER_URL/mcp
- GitHub: YOUR_GITHUB_URL

## Overview

Twiggy Genie enables natural-language food ordering
through its own AI assistant and external MCP clients.

The system uses a shared commerce backend with
code-level dietary, allergen, budget and order
confirmation safeguards.

## Technology Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: MongoDB Atlas, Mongoose
- AI: Google Gemini, Vercel AI SDK
- Protocol: MCP Streamable HTTP
- Validation: Zod
- Testing: Vitest
- Deployment: Render and Vercel

## Dataset

- 120 restaurants
- 3,000 dishes
- 6 cities
- 40 evaluation intents

## Local Setup

### Backend

cd backend
npm ci

Create .env from .env.example and configure
the required environment variables.

npm run build
npm run dev

### Frontend

cd frontend
npm ci

Create .env.local from .env.example and configure
the backend URL and Gemini API key.

npm run dev

## MCP Tools

1. search_restaurants
2. get_menu
3. add_to_cart
4. view_cart
5. preview_order
6. place_order
7. track_order
8. cancel_order

## Authentication

The MCP endpoint requires a per-user bearer token.

POST /api/eval/token

Example JSON profile:

{
  "diet": "veg",
  "allergens": ["peanuts"],
  "city": "Bengaluru",
  "budget": 500
}

Response:

{
  "token": "JWT_TOKEN"
}

Connect an MCP client using Streamable HTTP:

URL: YOUR_RENDER_URL/mcp

Authorization: Bearer JWT_TOKEN

The evaluator endpoint creates a fresh test user.

## Order Confirmation

Order placement requires a valid, unexpired,
user-bound confirmation ID.

The application revalidates cart contents and
enforces the existing approval flow before ordering.

Orders above INR 2,000 require additional approval.

Document the exact approval requests supported
by the deployed application here.

## Security

- Per-user authentication and data isolation
- Server-side dietary and allergen validation
- Budget validation
- Closed restaurant protection
- Expiring order confirmations
- Prompt injection defenses
- Input validation
- Rate limiting

## Evaluation

Run the evaluation suite:

cd evals
npm ci
npm run build
npm run security
npm run eval

### Actual Evaluation Results

| Metric | Result |
|---|---|
| Intents executed | PENDING |
| Successful tasks | PENDING |
| Task success rate | PENDING |
| Constraint violations | PENDING |
| Average tool calls | PENDING |
| Average latency | PENDING |
| Estimated cost | PENDING |

Reports are available in evals/results/.

## Feature Status

Document verified, partial and unimplemented
features accurately.

## Test Access

Users can create a demo account through signup.
Provide a dedicated test login here if required.

All orders and payments are simulated.

## AI Usage Log

AI assistance was used for architecture planning,
implementation support, debugging, UI improvements
and test generation.

Document the actual AI-assisted work, human
modifications and verification performed.

## Limitations

- Food catalogue and order delivery are simulated.
- Meal budget is a per-order spending limit.
- Order tracking uses polling unless push delivery
  has been separately implemented.
- Group checkout uses an AI-assisted handoff.
- Weather recommendations depend on external
  weather service availability.

## Architecture

See ARCHITECTURE.md for system design,
data models, security decisions and trade-offs.