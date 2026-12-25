
"use client";

import type { UIMessage } from "ai";

import ReactMarkdown from "react-markdown";

import {
  Bot,
  UserRound,
} from "lucide-react";

import ToolCallTrace from "./ToolCallTrace";

import OrderConfirmation from "./OrderConfirmation";

import VoiceOutput from "@/components/VoiceOutput";

import type {
  OrderPreview,
} from "@/lib/ai/types";

// ==========================================
// COMPONENT PROPS
// ==========================================

interface Props {
  message: UIMessage;

  token: string;

  onOrderPlaced?: (order: unknown) => void;

  locale?: string;
}

// ==========================================
// ORDER PREVIEW VALIDATION
// ==========================================

function getOrderPreview(
  output: unknown
): OrderPreview | null {

  if (
    !output ||
    typeof output !== "object"
  ) {
    return null;
  }

  const response =
    output as Record<string, any>;

  if (response.success === false) {
    return null;
  }

  const data =
    response.data ?? response;

  const total =
    data.total ??
    data.grandTotal ??
    data.totals?.total ??
    data.totals?.grandTotal;

  if (
    typeof data.confirmationId !== "string" ||
    typeof total !== "number" ||
    !Number.isFinite(total) ||
    total < 0
  ) {
    return null;
  }

  return {
    ...data,

    confirmationId:
      data.confirmationId,

    total,

    requiresExtraConfirmation:
      Boolean(data.requiresExtraConfirmation),
  };
}

// ==========================================
// CHAT MESSAGE COMPONENT
// ==========================================

export default function ChatMessage({
  message,
  token,
  onOrderPlaced,
  locale = "en-IN",
}: Props) {

  const isUser =
    message.role === "user";

  const isAssistant =
    message.role === "assistant";

  // Extract only readable text for voice output.

  const messageText = message.parts
    .map((part) =>
      part.type === "text" ? part.text : ""
    )
    .filter(Boolean)
    .join("\n")
    .trim();

  return (

    <div
      className={`
        flex items-start gap-3
        ${isUser
          ? "flex-row-reverse"
          : "flex-row"}
      `}
    >

      {/* USER OR ASSISTANT AVATAR */}

      <div
        className={`
          flex h-9 w-9 shrink-0
          items-center justify-center
          rounded-full
          ${isUser
            ? "bg-background text-foreground"
            : "bg-primary text-white"}
        `}
      >

        {isUser
          ? <UserRound size={19} />
          : <Bot size={19} />}

      </div>

      {/* MESSAGE CONTAINER */}

      <div
        className={`
          min-w-0 max-w-[85%]
          rounded-2xl px-4 py-3
          ${isUser
            ? "bg-primary text-white"
            : "border border-border bg-surface text-foreground"}
        `}
      >

        {message.parts.map(
          (part, index) => {

            // ==================================
            // TEXT MESSAGE
            // ==================================

            if (part.type === "text") {

              return (

                <div
                  key={index}
                  className="
                    space-y-2
                    break-words
                    text-sm leading-7
                  "
                >

                  <ReactMarkdown
                    components={{

                      a: ({ children }) => (
                        <span>{children}</span>
                      ),

                      img: () => null,
                    }}
                  >

                    {part.text}

                  </ReactMarkdown>

                </div>
              );
            }

            // ==================================
            // MCP TOOL CALL
            // ==================================

            if (
              part.type === "dynamic-tool" ||
              part.type.startsWith("tool-")
            ) {

              const item = part as any;

              const toolName =
                item.toolName ??
                part.type.replace(
                  "tool-",
                  ""
                );

              const preview =
                toolName === "preview_order" &&
                item.state === "output-available"
                  ? getOrderPreview(item.output)
                  : null;

              return (

                <div
                  key={item.toolCallId ?? index}
                >

                  <ToolCallTrace
                    toolName={toolName}
                    state={item.state}
                    input={item.input}
                    output={item.output}
                  />

                  {/* ORDER CONFIRMATION */}

                  {preview && (

                    <OrderConfirmation
                      preview={preview}
                      token={token}
                      onPlaced={onOrderPlaced}
                    />

                  )}

                </div>
              );
            }

            return null;
          }
        )}

        {/* ==================================
            MULTILINGUAL VOICE OUTPUT
        ================================== */}

        {isAssistant && messageText && (

          <div
            className="
              mt-3 flex items-center gap-2
              border-t border-border pt-2
            "
          >

            <VoiceOutput
              text={messageText}
              locale={locale}
            />

          </div>

        )}

      </div>

    </div>
  );
}
