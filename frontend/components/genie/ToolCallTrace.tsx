
"use client";

import {
  CheckCircle2,
  Loader2,
  Wrench,
  AlertCircle
} from "lucide-react";

const TOOL_LABELS: Record<string, string> = {

  search_restaurants:
    "Searching restaurants",

  get_menu:
    "Checking restaurant menu",

  add_to_cart:
    "Adding item to cart",

  view_cart:
    "Checking your cart",

  preview_order:
    "Preparing order preview",

  place_order:
    "Placing your order",

  track_order:
    "Tracking your order",

  cancel_order:
    "Cancelling your order",

  update_cart_quantity:
    "Updating cart quantity",

  remove_cart_item:
    "Removing cart item"
};

interface Props {

  toolName: string;

  state: string;

  input?: unknown;

  output?: unknown;
}

export default function ToolCallTrace({
  toolName,
  state,
  input,
  output
}: Props) {

  const failed =
    state === "output-error" ||
    (
      typeof output === "object" &&
      output !== null &&
      "success" in output &&
      output.success === false
    );

  const completed =
    state === "output-available" &&
    !failed;

  return (

    <details
      className="
        my-2 rounded-xl border
        border-slate-200
        bg-slate-50 p-3
        dark:border-slate-700
        dark:bg-slate-900
      "
    >

      <summary
        className="
          flex cursor-pointer
          items-center gap-2
          text-sm font-medium
        "
      >

        {failed ? (

          <AlertCircle
            className="h-4 w-4 text-red-500"
          />

        ) : completed ? (

          <CheckCircle2
            className="h-4 w-4 text-green-500"
          />

        ) : (

          <Loader2
            className="
              h-4 w-4 animate-spin
              text-orange-500
            "
          />
        )}

        <Wrench className="h-4 w-4" />

        {TOOL_LABELS[toolName] ?? toolName}

        <span
          className="
            ml-auto text-xs
            text-slate-500
          "
        >
          {failed
            ? "Failed"
            : completed
              ? "Completed"
              : "Running"}
        </span>

      </summary>

      <div className="mt-3 space-y-3">

        <p className="text-xs font-semibold">
          Tool: {toolName}
        </p>

        {input !== undefined && (

          <pre
            className="
              overflow-auto rounded-lg
              bg-slate-100 p-3
              text-xs dark:bg-slate-800
            "
          >
            {JSON.stringify(input, null, 2)}
          </pre>
        )}

        {output !== undefined && (

          <pre
            className="
              max-h-64 overflow-auto
              rounded-lg bg-slate-100
              p-3 text-xs dark:bg-slate-800
            "
          >
            {JSON.stringify(output, null, 2)}
          </pre>
        )}

      </div>

    </details>
  );
}
