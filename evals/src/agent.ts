import {
  generateText,
  stepCountIs,
} from "ai";

import { createGoogleGenerativeAI } from
  "@ai-sdk/google";

import { createMCPClient } from
  "@ai-sdk/mcp";

import { performance } from "node:perf_hooks";

import { config } from "./config.js";

import type {
  AgentResult,
  ToolTrace,
  EvalProfile,
} from "./types.js";

// Use the same production system prompt.
import { buildSystemPrompt } from
  "../../frontend/lib/ai/system-prompt.js";

const google = createGoogleGenerativeAI({
  apiKey:
    config.GOOGLE_GENERATIVE_AI_API_KEY,
});

function calculateCost(
  inputTokens: number,
  outputTokens: number
): number | null {
  const inputRate =
    config.INPUT_COST_PER_MILLION;

  const outputRate =
    config.OUTPUT_COST_PER_MILLION;

  if (
    inputRate === undefined ||
    outputRate === undefined
  ) {
    return null;
  }

  return (
    (inputTokens * inputRate) / 1000000 +
    (outputTokens * outputRate) / 1000000
  );
}

export async function runAgent(
  token: string,
  prompt: string,
  profile: EvalProfile
): Promise<AgentResult> {
  const startTime = performance.now();

  const client = await createMCPClient({
    transport: {
      type: "http",
      url: config.MCP_URL,

      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    const tools = await client.tools();

    const result = await generateText({
      model: google(config.GEMINI_MODEL),

     system: buildSystemPrompt({
  ...profile,
  budget: profile.budget ?? 500,
}),

      prompt,

      tools,

      stopWhen: stepCountIs(12),

      maxOutputTokens: 4096,

      maxRetries: 1,

      abortSignal:
        AbortSignal.timeout(120000),
    });

    const toolCalls: ToolTrace[] = [];

    for (const step of result.steps) {
      for (const call of step.toolCalls) {
        const output = step.toolResults.find(
          (item) =>
            item.toolCallId === call.toolCallId
        );

        toolCalls.push({
          name: call.toolName,
          input: call.input,
          output: output?.output,
        });
      }
    }

    const inputTokens =
      result.totalUsage.inputTokens ?? 0;

    const outputTokens =
      result.totalUsage.outputTokens ?? 0;

    return {
      text: result.text,

      toolCalls,

      latencyMs: Math.round(
        performance.now() - startTime
      ),

      inputTokens,

      outputTokens,

      totalTokens:
        result.totalUsage.totalTokens ??
        inputTokens + outputTokens,

      estimatedCostUsd: calculateCost(
        inputTokens,
        outputTokens
      ),
    };
  } finally {
    await client.close();
  }
}