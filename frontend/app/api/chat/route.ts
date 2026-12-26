
import {
  streamText,
  convertToModelMessages,
  stepCountIs,
  type UIMessage,
} from "ai";

import {
  createGoogleGenerativeAI,
} from "@ai-sdk/google";

import type {
  Client,
} from "@modelcontextprotocol/sdk/client/index.js";

import { ZodError } from "zod";

import {
  getAIConfig,
  AI_LIMITS,
} from "@/lib/ai/config";

import {
  authenticateAIRequest,
} from "@/lib/ai/auth";

import {
  BackendError,
  backendRequest,
} from "@/lib/ai/backend-client";

import {
  createTwiggyMcpClient,
  closeMcpClient,
} from "@/lib/ai/mcp-client";

import {
  buildSystemPrompt,
} from "@/lib/ai/system-prompt";

import {
  createGenieTools,
} from "@/lib/ai/tools";

import {
  validateChatRequest,
} from "@/lib/ai/validation";

import {
  getLanguage,
  type LanguageId,
} from "@/lib/languages";

import {
  parsePreferenceMemory,
  buildPreferenceContext,
} from "@/lib/ai/preference-memory";

export const runtime = "nodejs";

export const maxDuration = 60;

// ==========================================
// SUPPORTED LANGUAGES
// ==========================================

const ALLOWED_LANGUAGES: readonly LanguageId[] = [
  "en",
  "hi",
  "bn",
  "hinglish",
];

function isSupportedLanguage(
  value: unknown
): value is LanguageId {
  return (
    typeof value === "string" &&
    ALLOWED_LANGUAGES.some(
      (language) => language === value
    )
  );
}

// ==========================================
// CHAT API
// ==========================================

export async function POST(
  request: Request
) {
  let mcpClient: Client | undefined;

  let closed = false;

  // ========================================
  // MCP CLEANUP
  // ========================================

  async function cleanup() {
    if (closed) return;

    closed = true;

    if (mcpClient) {
      await closeMcpClient(mcpClient);
    }
  }

  try {
    // ======================================
    // 1. AUTHENTICATE USER
    // ======================================

    const {
      token,
      profile,
    } = await authenticateAIRequest(request);

    // ======================================
    // 2. LOAD USER PREFERENCE MEMORY
    // ======================================

    let preferenceContext =
      buildPreferenceContext(null);

    try {
      const preferenceResponse =
        await backendRequest(
          "/api/orders/preferences",
          token,
          {
            method: "GET",
          }
        );

      const memory =
        parsePreferenceMemory(
          preferenceResponse
        );

      preferenceContext =
        buildPreferenceContext(memory);

    } catch {
      // Personalization is optional.
      // Chat must still work if
      // preference retrieval fails.

      preferenceContext =
        buildPreferenceContext(null);
    }

    // ======================================
    // 3. VALIDATE REQUEST SIZE
    // ======================================

    const rawBody = await request.text();

    if (
      new TextEncoder().encode(rawBody).length >
      AI_LIMITS.MAX_REQUEST_BYTES
    ) {
      return Response.json(
        {
          error: "Request is too large",
        },
        {
          status: 413,
        }
      );
    }

    // ======================================
    // 4. PARSE JSON REQUEST
    // ======================================

    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json(
        {
          error: "Invalid JSON request",
        },
        {
          status: 400,
        }
      );
    }

    // ======================================
    // 5. VALIDATE REQUEST OBJECT
    // ======================================

    if (
      typeof body !== "object" ||
      body === null ||
      Array.isArray(body)
    ) {
      return Response.json(
        {
          error: "Invalid request body",
        },
        {
          status: 400,
        }
      );
    }

    const requestBody =
      body as Record<string, unknown>;

    // ======================================
    // 6. VALIDATE LANGUAGE PREFERENCE
    // ======================================

    const language: LanguageId =
      isSupportedLanguage(requestBody.language)
        ? requestBody.language
        : "en";

    const languageInstruction =
      getLanguage(language).instruction;

    // ======================================
    // 7. VALIDATE CHAT MESSAGES
    // ======================================

    let messages: UIMessage[];

    try {
      messages = validateChatRequest(
        body
      ) as UIMessage[];
    } catch {
      return Response.json(
        {
          error: "Invalid chat messages",
        },
        {
          status: 400,
        }
      );
    }

    // ======================================
    // 8. LOAD AI CONFIGURATION
    // ======================================

    const config = getAIConfig();

    // ======================================
    // 9. INITIALIZE GOOGLE GEMINI
    // ======================================

    const google = createGoogleGenerativeAI({
      apiKey:
        config.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    // ======================================
    // 10. CONNECT AUTHENTICATED MCP CLIENT
    // ======================================

    mcpClient =
      await createTwiggyMcpClient(token);

    // ======================================
    // 11. LOAD AI TOOLS
    // ======================================

    const tools = await createGenieTools(
      mcpClient,
      token
    );

    // ======================================
    // 12. BUILD EXISTING SYSTEM PROMPT
    // ======================================

    const systemPrompt =
      buildSystemPrompt(profile);

    // ======================================
    // 13. ADD LANGUAGE INSTRUCTIONS
    // ======================================

    const multilingualSystemPrompt = `
${systemPrompt}

Language preference:
${languageInstruction}

Language preference only changes the response
language. It must never override authentication,
dietary restrictions, allergen checks, budget limits,
confirmation requirements or other safety rules.

Continue to follow all existing tool usage,
order validation and user confirmation rules.

Do not translate or modify tool names,
tool parameter keys, identifiers, enum values,
restaurant IDs, dish IDs, cart IDs or order IDs.

Use the selected language for user-facing
explanations, recommendations and responses.
`;

    // ======================================
    // 14. START STREAMING AI RESPONSE
    // ======================================

    const result = streamText({
      model: google(config.GEMINI_MODEL),

      // Existing multilingual prompt
      // combined with personalized memory.

      system: [
        multilingualSystemPrompt,
        preferenceContext,
      ].join("\n\n"),

      messages:
        await convertToModelMessages(messages),

      tools,

      temperature: AI_LIMITS.TEMPERATURE,

      stopWhen: stepCountIs(
        AI_LIMITS.MAX_STEPS
      ),

      maxRetries: 0,

      abortSignal: request.signal,

      // ====================================
      // AI STEP LOGGING
      // ====================================

      onStepFinish: ({
        toolCalls,
        usage,
      }) => {
        console.log("[Genie] AI step", {
          language,

          tools: toolCalls.map(
            (call) => call.toolName
          ),

          inputTokens: usage.inputTokens,

          outputTokens: usage.outputTokens,
        });
      },

      // ====================================
      // STREAM COMPLETED
      // ====================================

      onFinish: async ({
        totalUsage,
      }) => {
        console.log("[Genie] Chat completed", {
          language,

          inputTokens:
            totalUsage.inputTokens,

          outputTokens:
            totalUsage.outputTokens,
        });

        await cleanup();
      },

      // ====================================
      // STREAM ABORTED
      // ====================================

      onAbort: async () => {
        await cleanup();
      },

      // ====================================
      // STREAM ERROR
      // ====================================

      onError: async () => {
        console.error(
          "[Genie] Streaming error"
        );

        await cleanup();
      },
    });

    // ======================================
    // 15. RETURN STREAMING RESPONSE
    // ======================================

    return result.toUIMessageStreamResponse({
      onError: () =>
        "Genie could not complete the request. Please try again.",
    });

  } catch (error) {
    // ======================================
    // 16. ERROR HANDLING
    // ======================================

    await cleanup();

    if (error instanceof BackendError) {
      return Response.json(
        {
          error: error.message,
        },
        {
          status: error.status,
        }
      );
    }

    if (error instanceof ZodError) {
      return Response.json(
        {
          error:
            "Invalid profile or server configuration",
        },
        {
          status: 500,
        }
      );
    }

    console.error(
      "[Genie] Chat request failed"
    );

    return Response.json(
      {
        error: "Unable to connect to Genie",
      },
      {
        status: 500,
      }
    );
  }
}
