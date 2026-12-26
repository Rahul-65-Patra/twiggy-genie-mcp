
import { z } from "zod";

const configSchema = z.object({
  TWIGGY_API_URL: z.string().url(),

  TWIGGY_MCP_URL: z.string().url(),

  GOOGLE_GENERATIVE_AI_API_KEY:
    z.string().min(1),

  GEMINI_MODEL:
    z.string().min(1)
});

export function getAIConfig() {
  return configSchema.parse({
    TWIGGY_API_URL:
      process.env.TWIGGY_API_URL,

    TWIGGY_MCP_URL:
      process.env.TWIGGY_MCP_URL,

    GOOGLE_GENERATIVE_AI_API_KEY:
      process.env.GOOGLE_GENERATIVE_AI_API_KEY,

    GEMINI_MODEL:
      process.env.GEMINI_MODEL ??
      "gemini-3.5-flash-lite"
  });
}

export const AI_LIMITS = {
  MAX_STEPS: 8,

  MAX_MESSAGES: 40,

  MAX_MESSAGE_LENGTH: 6000,

  MAX_REQUEST_BYTES: 250000,

  REQUEST_TIMEOUT_MS: 30000,

  TEMPERATURE: 0.2
} as const;
