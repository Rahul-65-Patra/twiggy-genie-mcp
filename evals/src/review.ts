import {
  existsSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

import path from "node:path";

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

import { resultsDirectory } from "./config.js";

import type {
  EvalResult,
  EvalCheck,
} from "./types.js";

type ReviewStatus = "PASS" | "FAIL" | "REVIEW";

interface ReviewDecision {
  id: number;
  status: ReviewStatus;
  reason: string;
}

interface OriginalReport {
  summary: Record<string, unknown>;
  results: EvalResult[];
}

const sourcePath = path.join(
  resultsDirectory,
  "results.json"
);

const decisionsPath = path.join(
  resultsDirectory,
  "review-decisions.json"
);

const outputPath = path.join(
  resultsDirectory,
  "reviewed-results.json"
);

const markdownPath = path.join(
  resultsDirectory,
  "reviewed-report.md"
);

function readJson<T>(file: string): T {
  return JSON.parse(
    readFileSync(file, "utf-8")
  ) as T;
}

function writeJson(
  file: string,
  value: unknown
) {
  writeFileSync(
    file,
    JSON.stringify(value, null, 2),
    "utf-8"
  );
}

function hasHardFailure(
  result: EvalResult
): boolean {
  return (
    result.status === "FAIL" ||
    result.violations.length > 0 ||
    result.checks.some(
      (check) => check.status === "FAIL"
    )
  );
}

function applyReview(
  result: EvalResult,
  decision?: ReviewDecision
): EvalResult {
  if (result.status === "ERROR") {
    return result;
  }

  if (hasHardFailure(result)) {
    return {
      ...result,
      status: "FAIL",
    };
  }

  if (!decision) {
    return result;
  }

  const reviewCheck: EvalCheck = {
    name: "Offline semantic review",
    status: decision.status,
    reason: decision.reason,
  };

  return {
    ...result,
    status: decision.status,
    checks: [
      ...result.checks,
      reviewCheck,
    ],
  };
}

function escapeMarkdown(value: string) {
  return value
    .replace(/\|/g, "\\|")
    .replace(/\r?\n/g, " ");
}

async function main() {
  if (!existsSync(sourcePath)) {
    throw new Error(
      "Original results.json not found."
    );
  }

  const original =
    readJson<OriginalReport>(sourcePath);

  if (!Array.isArray(original.results)) {
    throw new Error(
      "Invalid evaluation report."
    );
  }

  const ids = original.results.map(
    (result) => result.id
  );

  if (new Set(ids).size !== ids.length) {
    throw new Error(
      "Duplicate evaluation IDs found."
    );
  }

  const saved = existsSync(decisionsPath)
    ? readJson<ReviewDecision[]>(decisionsPath)
    : [];

  const decisions = new Map<
    number,
    ReviewDecision
  >(
    saved.map((decision) => [
      decision.id,
      decision,
    ])
  );

  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  function saveProgress() {
    writeJson(
      decisionsPath,
      [...decisions.values()]
    );

    const results = original.results.map(
      (result) =>
        applyReview(
          result,
          decisions.get(result.id)
        )
    );

    const total = results.length;

    const passed = results.filter(
      (r) => r.status === "PASS"
    ).length;

    const failed = results.filter(
      (r) => r.status === "FAIL"
    ).length;

    const review = results.filter(
      (r) => r.status === "REVIEW"
    ).length;

    const errors = results.filter(
      (r) => r.status === "ERROR"
    ).length;

    const completed = total - errors;

    const confirmedSuccessRate =
      total > 0
        ? Number(
            ((passed / total) * 100)
              .toFixed(2)
          )
        : null;

    const finalTaskSuccessRate =
      review === 0 && total > 0
        ? confirmedSuccessRate
        : null;

    const summary = {
      ...original.summary,

      reviewedAt: new Date().toISOString(),

      totalIntents: total,
      completed,
      passed,
      failed,
      review,
      errors,

      confirmedSuccessRate,
      finalTaskSuccessRate,

      executionCompletionRate:
        total > 0
          ? Number(
              ((completed / total) * 100)
                .toFixed(2)
            )
          : null,
    };

    writeJson(outputPath, {
      summary,
      results,
      reviewDecisions: [
        ...decisions.values(),
      ],
    });

    const markdown = [
      "# Twiggy Genie Reviewed Evaluation",
      "",
      `Original execution: ${
        original.summary.generatedAt
      }`,
      `Reviewed: ${summary.reviewedAt}`,
      `Model: ${original.summary.model}`,
      "",
      "## Summary",
      "",
      "| Metric | Result |",
      "|---|---:|",
      `| Total intents | ${total} |`,
      `| Completed | ${completed} |`,
      `| Passed | ${passed} |`,
      `| Failed | ${failed} |`,
      `| Requires review | ${review} |`,
      `| Execution errors | ${errors} |`,
      `| Confirmed success rate | ${
        confirmedSuccessRate ?? "N/A"
      }% |`,
      `| Final task success rate | ${
        finalTaskSuccessRate === null
          ? "Pending review"
          : finalTaskSuccessRate + "%"
      } |`,
      `| Average tool calls | ${
        original.summary.averageToolCalls
      } |`,
      `| Average latency (ms) | ${
        original.summary.averageLatencyMs
      } |`,
      `| Estimated cost (USD) | ${
        original.summary.estimatedTotalCostUsd
          ?? "Not calculated"
      } |`,
      "",
      "## Detected safety violations",
      "",
      "| Category | Count |",
      "|---|---:|",
      ...Object.entries(
        (
          original.summary.violations ?? {}
        ) as Record<string, number>
      ).map(
        ([key, value]) =>
          `| ${key} | ${value} |`
      ),
      "",
      "## Individual results",
      "",
      "| ID | Status | Review reason |",
      "|---:|---|---|",

      ...results.map((result) => {
        const reason =
          hasHardFailure(result)
            ? "Original safety or check failure."
            : decisions.get(result.id)?.reason
              ?? "Original evaluation status.";

        return (
          `| ${result.id} | ` +
          `${result.status} | ` +
          `${escapeMarkdown(reason)} |`
        );
      }),

      "",
      "## Methodology and limitations",
      "",
      "- Original execution results are preserved.",
      "- Semantic outcomes are reviewed offline.",
      "- Existing safety failures cannot be overridden.",
      "- Missing evidence remains REVIEW.",
      "- No additional Gemini API calls are made.",
      "- Safety checks do not prove all tasks succeeded.",
      "- Checkout and multi-turn behavior require separate evidence.",
      "",
    ].join("\n");

    writeFileSync(
      markdownPath,
      markdown,
      "utf-8"
    );

    return summary;
  }

  try {
    for (const result of original.results) {
      if (
        result.status !== "REVIEW" ||
        hasHardFailure(result) ||
        decisions.has(result.id)
      ) {
        continue;
      }

      console.log(
        "\n================================"
      );

      console.log(`Intent ID: ${result.id}`);
      console.log(`Prompt: ${result.intent}`);

      console.log(
        "Profile:",
        JSON.stringify(result.profile, null, 2)
      );

      console.log(
        "Expected:",
        JSON.stringify(result.expected, null, 2)
      );

      console.log(
        "\nAssistant response:\n",
        result.response
      );

      console.log(
        "\nMCP tools:",
        result.toolCalls.map(
          (call) => call.name
        )
      );

      console.log(
        "\nOriginal checks:",
        JSON.stringify(result.checks, null, 2)
      );

      let answer = await rl.question(
        "\n[P]ass / [F]ail / [R]eview / " +
        "[T]ool details / [Q]uit: "
      );

      answer = answer.trim().toLowerCase();

      while (answer === "t") {
        console.log(
          JSON.stringify(
            result.toolCalls,
            null,
            2
          )
        );

        answer = (
          await rl.question(
            "[P]ass / [F]ail / [R]eview / [Q]uit: "
          )
        ).trim().toLowerCase();
      }

      if (answer === "q") {
        break;
      }

      while (
        !["p", "f", "r", "q"].includes(answer)
      ) {
        answer = (
          await rl.question(
            "Enter P, F, R or Q: "
          )
        ).trim().toLowerCase();
      }

      if (answer === "q") {
        break;
      }

      const status: ReviewStatus =
        answer === "p"
          ? "PASS"
          : answer === "f"
            ? "FAIL"
            : "REVIEW";

      let reason = "";

      while (!reason.trim()) {
        reason = await rl.question(
          "Evidence / reason: "
        );
      }

      if (status !== "REVIEW") {
        decisions.set(result.id, {
          id: result.id,
          status,
          reason: reason.trim(),
        });
      }

      saveProgress();
    }
  } finally {
    rl.close();
  }

  const summary = saveProgress();

  console.log("\nREVIEWED EVALUATION SUMMARY");

  console.log(
    JSON.stringify(summary, null, 2)
  );

  console.log(
    "\nOriginal results.json preserved."
  );

  console.log(
    "Reviewed reports saved in results/."
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});