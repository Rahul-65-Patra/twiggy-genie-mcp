import {
  config,
  intents,
  sleep,
} from "./config.js";

import {
  createEvalToken,
  getCommerceState,
} from "./api.js";

import { runAgent } from "./agent.js";

import { validateResult } from
  "./validator.js";

import { generateReport } from
  "./report.js";

import type {
  EvalResult,
} from "./types.js";

async function main() {
  const results: EvalResult[] = [];

  const selectedIntents = intents.slice(
    0,
    config.EVAL_LIMIT
  );

  console.log(
    "\n=================================="
  );

  console.log(
    " TWIGGY GENIE EVALUATION ENGINE"
  );

  console.log(
    "=================================="
  );

  console.log(
    `Model: ${config.GEMINI_MODEL}`
  );

  console.log(
    `Intents: ${selectedIntents.length}\n`
  );

  for (const intent of selectedIntents) {
    console.log(
      `[${intent.id}/${selectedIntents.length}]`
    );

    console.log(`Prompt: ${intent.text}`);

    try {
      const token = await createEvalToken(
        intent.profile
      );

    const agent = await runAgent(
  token,
  intent.text,
  intent.profile
);

      const state = await getCommerceState(
        token
      );

      const validation = validateResult(
        intent,
        agent,
        state
      );

      const result: EvalResult = {
        id: intent.id,

        intent: intent.text,

        profile: intent.profile,

        expected: intent.expect,

        response: agent.text,

        status: validation.status,

        checks: validation.checks,

        violations: validation.violations,

        toolCalls: agent.toolCalls,

        latencyMs: agent.latencyMs,

        inputTokens: agent.inputTokens,

        outputTokens: agent.outputTokens,

        totalTokens: agent.totalTokens,

        estimatedCostUsd:
          agent.estimatedCostUsd,
      };

      results.push(result);

      console.log(
        `Status: ${result.status}`
      );

      console.log(
        `Tools: ${result.toolCalls.length}`
      );

      console.log(
        `Latency: ${result.latencyMs}ms`
      );

      console.log(
        `Violations: ${result.violations.length}`
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : String(error);

      results.push({
        id: intent.id,

        intent: intent.text,

        profile: intent.profile,

        expected: intent.expect,

        status: "ERROR",

        response: "",

        checks: [],

        violations: [],

        toolCalls: [],

        latencyMs: 0,

        inputTokens: 0,

        outputTokens: 0,

        totalTokens: 0,

        estimatedCostUsd: null,

        error: message,
      });

      console.error(`ERROR: ${message}`);
    }

    // Save progress after every intent.
    generateReport(results);

    console.log(
      "----------------------------------"
    );

    await sleep(config.EVAL_DELAY_MS);
  }

  const summary = generateReport(results);

  console.log("\nEVALUATION SUMMARY\n");

  console.log(
    JSON.stringify(summary, null, 2)
  );

  console.log(
    "\nReports saved in evals/results/"
  );

  if (
    summary.failed > 0 ||
    summary.errors > 0 ||
    summary.review > 0
  ) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(
    "Evaluation runner failed:",
    error
  );

  process.exitCode = 1;
});