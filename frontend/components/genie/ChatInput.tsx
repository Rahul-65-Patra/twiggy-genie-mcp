
"use client";

import { useState } from "react";

import {
  Send,
  Square,
} from "lucide-react";

import VoiceInput from "@/components/VoiceInput";

interface Props {
  onSend: (message: string) => void;

  onStop: () => void;

  busy: boolean;

  locale?: string;
}

export default function ChatInput({
  onSend,
  onStop,
  busy,
  locale = "en-IN",
}: Props) {

  const [input, setInput] =
    useState("");

  function submit() {

    const text = input.trim();

    if (!text || busy) {
      return;
    }

    onSend(text);

    setInput("");
  }

  return (

    <form

      onSubmit={(event) => {

        event.preventDefault();

        submit();
      }}

      className="
        flex items-end gap-2
        rounded-2xl border
        border-border bg-surface
        p-3 shadow-sm
        transition
        focus-within:border-primary
      "
    >

      {/* CHAT TEXT INPUT */}

      <textarea

        value={input}

        onChange={(event) =>
          setInput(event.target.value)
        }

        onKeyDown={(event) => {

          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {

            event.preventDefault();

            submit();
          }
        }}

        placeholder="Ask Genie for your favourite food..."

        aria-label="Chat message"

        rows={1}

        maxLength={6000}

        disabled={busy}

        className="
          max-h-40 min-h-10
          min-w-0 flex-1
          resize-y bg-transparent
          px-2 py-2 text-sm
          text-foreground
          placeholder:text-muted
          outline-none
          disabled:opacity-60
        "
      />

      {/* MULTILINGUAL VOICE INPUT */}

      <VoiceInput
        key={locale}
        locale={locale}
        disabled={busy}
        onTranscript={(text) => {
          if (!busy) {
            setInput(text.slice(0, 6000));
          }
        }}
      />

      {/* STOP OR SEND BUTTON */}

      {busy ? (

        <button

          type="button"

          onClick={onStop}

          aria-label="Stop response"

          title="Stop response"

          className="
            shrink-0 rounded-xl
            bg-foreground
            p-3 text-background
            transition
            hover:opacity-80
          "
        >

          <Square size={18} />

        </button>

      ) : (

        <button

          type="submit"

          disabled={!input.trim()}

          aria-label="Send message"

          title="Send message"

          className="
            shrink-0 rounded-xl
            bg-primary
            p-3 text-white
            transition
            hover:opacity-90
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
        >

          <Send size={18} />

        </button>
      )}

    </form>
  );
}
