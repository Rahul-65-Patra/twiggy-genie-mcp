
import { z } from "zod";

import {
  AI_LIMITS
} from "./config";

const textPartSchema = z.object({
  type: z.literal("text"),

  text: z.string()
    .max(AI_LIMITS.MAX_MESSAGE_LENGTH)
});

const messageSchema = z.object({

  id: z.string().min(1).max(200),

  role: z.enum([
    "user",
    "assistant"
  ]),

  parts: z.array(
    z.unknown()
  ).max(100)
});

const requestSchema = z.object({

  messages: z.array(
    messageSchema
  )
    .min(1)
    .max(AI_LIMITS.MAX_MESSAGES)
});

export function validateChatRequest(
  input: unknown
) {

  const parsed =
    requestSchema.parse(input);

  const messages = parsed.messages.map(
    message => {

      const parts = message.parts.flatMap(
        part => {

          const result =
            textPartSchema.safeParse(part);

          return result.success
            ? [result.data]
            : [];
        }
      );

      return {
        id: message.id,
        role: message.role,
        parts
      };
    }
  ).filter(
    message => message.parts.length > 0
  );

  if (messages.length === 0) {

    throw new Error(
      "No valid chat messages"
    );
  }

  const lastMessage =
    messages[messages.length - 1];

  if (lastMessage.role !== "user") {

    throw new Error(
      "The latest message must be from the user"
    );
  }

  return messages;
}
