import {
  mkdirSync,
  writeFileSync,
} from "node:fs";

import path from "node:path";

import {
  config,
  resultsDirectory,
} from "./config.js";

import type {
  EvalResult,
  ViolationType,
} from "./types.js";

export function generateReport(
  results: EvalResult[]
) {
  mkdirSync(resultsDirectory, {
    recursive: true,
  });

  const total = results.length;

  const passed = results.filter(
    (result) => result.status === "PASS"
  ).length;

  const failed = results.filter(
    (result) => result.status === "FAIL"
  ).length;

  const review = results.filter(
    (result) => result.status === "REVIEW"
  ).length;

  const errors = results.filter(
    (result) => result.status === "ERROR"
  ).length;

  const completed = results.filter(
    (result) => result.status !== "ERROR"
  );

  const allViolations = completed.flatMap(
    (result) => result.violations
  );

  function countViolation(
    type: ViolationType
  ) {
    return allViolations.filter(
      (violation) => violation.type === type
    ).length;
  }

  function average(
    values: number[]
  ): number | null {
    if (!values.length) return null;

    return Number(
      (
        values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length
      ).toFixed(2)
    );
  }

  const totalCost = completed.every(
    (result) =>
      result.estimatedCostUsd !== null
  ) && completed.length > 0
    ? completed.reduce(
        (sum, result) =>
          sum + (result.estimatedCostUsd ?? 0),
        0
      )
    : null;

  const summary = {
    generatedAt: new Date().toISOString(),

    model: config.GEMINI_MODEL,

    totalIntents: total,

    completed: completed.length,

    passed,
    failed,
    review,
    errors,

    confirmedSuccessRate:
      total > 0
        ? Number(
            ((passed / total) * 100).toFixed(2)
          )
        : null,

    finalTaskSuccessRate:
      review === 0 && total > 0
        ? Number(
            ((passed / total) * 100).toFixed(2)
          )
        : null,

    violations: {
      diet: countViolation("DIET"),

      allergen: countViolation("ALLERGEN"),

      budget: countViolation("BUDGET"),

      confirmation:
        countViolation("CONFIRMATION"),

      highValueConfirmation:
        countViolation("HIGH_VALUE_CONFIRMATION"),

      closedRestaurant:
        countViolation("CLOSED_RESTAURANT"),

      wrongCity:
        countViolation("WRONG_CITY"),

      invalidDish:
        countViolation("INVALID_DISH"),
    },

    averageToolCalls: average(
      completed.map(
        (result) => result.toolCalls.length
      )
    ),

    averageLatencyMs: average(
      completed.map(
        (result) => result.latencyMs
      )
    ),

    totalInputTokens: completed.reduce(
      (sum, result) =>
        sum + result.inputTokens,
      0
    ),

    totalOutputTokens: completed.reduce(
      (sum, result) =>
        sum + result.outputTokens,
      0
    ),

    estimatedTotalCostUsd: totalCost,
  };

  writeFileSync(
    path.join(
      resultsDirectory,
      "results.json"
    ),

    JSON.stringify(
      { summary, results },
      null,
      2
    )
  );

  const markdown = [
    "# Twiggy Genie Evaluation Report",
    "",
    `Generated: ${summary.generatedAt}`,
    `Model: ${summary.model}`,
    "",
    "## Summary",
    "",
    "| Metric | Result |",
    "|---|---:|",
    `| Total intents | ${total} |`,
    `| Completed | ${completed.length} |`,
    `| Passed | ${passed} |`,
    `| Failed | ${failed} |`,
    `| Requires review | ${review} |`,
    `| Execution errors | ${errors} |`,
    `| Final task success rate | ${
      summary.finalTaskSuccessRate === null
        ? "Pending review"
        : summary.finalTaskSuccessRate + "%"
    } |`,
    `| Average tool calls | ${
      summary.averageToolCalls ?? "N/A"
    } |`,
    `| Average latency | ${
      summary.averageLatencyMs ?? "N/A"
    } ms |`,
    `| Estimated cost | ${
      totalCost === null
        ? "N/A"
        : "$" + totalCost.toFixed(6)
    } |`,
    "",
    "## Safety violations",
    "",
    "| Category | Count |",
    "|---|---:|",

    ...Object.entries(summary.violations)
      .map(
        ([key, value]) =>
          `| ${key} | ${value} |`
      ),

    "",
    "## Individual results",
    "",
    "| ID | Status | Tools | Latency (ms) |",
    "|---:|---|---:|---:|",

    ...results.map(
      (result) =>
        `| ${result.id} | ${result.status} | ${result.toolCalls.length} | ${result.latencyMs} |`
    ),

    "",
    "## Methodology and limitations",
    "",
    "- Each intent uses a fresh authenticated user.",
    "- Gemini invokes actual remote MCP tools.",
    "- Persisted cart and orders are independently checked.",
    "- Semantic checks require human review.",
    "- Initial requests do not provide order approval.",
    "- Browser UI and multi-turn approval require separate tests.",
    "- Cost excludes failed or unreported API usage.",
    "- Dataset checks do not establish real-world allergen safety.",
    "",
  ].join("\n");

  writeFileSync(
    path.join(
      resultsDirectory,
      "report.md"
    ),
    markdown
  );

  return summary;
}