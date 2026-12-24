
import {
  streamText,
  convertToModelMessages,
  stepCountIs,
  type UIMessage
} from "ai";

import {
  createGoogleGenerativeAI
} from "@ai-sdk/google";

import type {
  Client
} from "@modelcontextprotocol/sdk/client/index.js";

import { ZodError } from "zod";

import {
  getAIConfig,
  AI_LIMITS
} from "@/lib/ai/config";

import {
  authenticateAIRequest
} from "@/lib/ai/auth";

import {
  BackendError
} from "@/lib/ai/backend-client";

import {
  createTwiggyMcpClient,
  closeMcpClient
} from "@/lib/ai/mcp-client";

import {
  buildSystemPrompt
} from "@/lib/ai/system-prompt";

import {
  createGenieTools
} from "@/lib/ai/tools";

import {
  validateChatRequest
} from "@/lib/ai/validation";

export const runtime = "nodejs";

export const maxDuration = 60;

export async function POST(
  request: Request
) {

  let mcpClient: Client | undefined;

  let closed = false;

  async function cleanup() {

    if (closed) return;

    closed = true;

    if (mcpClient) {
      await closeMcpClient(mcpClient);
    }
  }

  try {

    // 1. Authenticate user

    const {
      token,
      profile
    } = await authenticateAIRequest(request);

    // 2. Validate request size

    const rawBody = await request.text();

    if (
      new TextEncoder().encode(rawBody).length >
      AI_LIMITS.MAX_REQUEST_BYTES
    ) {

      return Response.json(
        {
          error: "Request is too large"
        },
        {
          status: 413
        }
      );
    }

    let body: unknown;

    try {

      body = JSON.parse(rawBody);

    } catch {

      return Response.json(
        {
          error: "Invalid JSON request"
        },
        {
          status: 400
        }
      );
    }

    let messages: UIMessage[];

    try {

      messages = validateChatRequest(
        body
      ) as UIMessage[];

    } catch {

      return Response.json(
        {
          error: "Invalid chat messages"
        },
        {
          status: 400
        }
      );
    }

    // 3. Load AI configuration

    const config = getAIConfig();

    // 4. Initialize Gemini

    const google =
      createGoogleGenerativeAI({
        apiKey:
          config.GOOGLE_GENERATIVE_AI_API_KEY
      });

    // 5. Connect authenticated MCP client

    mcpClient =
      await createTwiggyMcpClient(token);

    // 6. Load AI tools

    const tools = await createGenieTools(
      mcpClient,
      token
    );

    // 7. Build system prompt

    const systemPrompt =
      buildSystemPrompt(profile);

    // 8. Start streaming AI response

    const result = streamText({

      model: google(config.GEMINI_MODEL),

      system: systemPrompt,

      messages:
        await convertToModelMessages(messages),

      tools,

      temperature: AI_LIMITS.TEMPERATURE,

      stopWhen: stepCountIs(
        AI_LIMITS.MAX_STEPS
      ),

      maxRetries: 0,

      abortSignal: request.signal,

      onStepFinish: ({
        toolCalls,
        usage
      }) => {

        console.log("[Genie] AI step", {

          tools: toolCalls.map(
            call => call.toolName
          ),

          inputTokens: usage.inputTokens,

          outputTokens: usage.outputTokens
        });
      },

      onFinish: async ({
        totalUsage
      }) => {

        console.log("[Genie] Chat completed", {

          inputTokens:
            totalUsage.inputTokens,

          outputTokens:
            totalUsage.outputTokens
        });

        await cleanup();
      },

      onAbort: async () => {

        await cleanup();
      },

      onError: async () => {

        console.error(
          "[Genie] Streaming error"
        );

        await cleanup();
      }
    });

    // 9. Return streaming response

    return result.toUIMessageStreamResponse({

      onError: () =>
        "Genie could not complete the request. Please try again."
    });

  } catch (error) {

    await cleanup();

    if (error instanceof BackendError) {

      return Response.json(
        {
          error: error.message
        },
        {
          status: error.status
        }
      );
    }

    if (error instanceof ZodError) {

      return Response.json(
        {
          error: "Invalid profile or server configuration"
        },
        {
          status: 500
        }
      );
    }

    console.error(
      "[Genie] Chat request failed"
    );

    return Response.json(
      {
        error: "Unable to connect to Genie"
      },
      {
        status: 500
      }
    );
  }
}
