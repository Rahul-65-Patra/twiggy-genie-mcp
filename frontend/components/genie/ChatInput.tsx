
"use client";

import { useState } from "react";

import {
  Send,
  Square
} from "lucide-react";

interface Props {

  onSend: (message: string) => void;

  onStop: () => void;

  busy: boolean;
}

export default function ChatInput({
  onSend,
  onStop,
  busy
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

      onSubmit={event => {

        event.preventDefault();

        submit();
      }}

      className="
        flex items-end gap-2
        rounded-2xl border
        border-slate-200 bg-white
        p-3 shadow-sm
      "
    >

      <textarea

        value={input}

        onChange={event =>
          setInput(event.target.value)
        }

        onKeyDown={event => {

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

        rows={1}

        maxLength={6000}

        className="
          max-h-40 min-h-10 flex-1
          resize-y bg-transparent
          px-2 py-2 text-sm
          text-slate-900
          outline-none
        "
      />

      {busy ? (

        <button

          type="button"

          onClick={onStop}

          aria-label="Stop response"

          className="
            rounded-xl bg-slate-800
            p-3 text-white
          "
        >

          <Square size={18} />

        </button>

      ) : (

        <button

          type="submit"

          disabled={!input.trim()}

          aria-label="Send message"

          className="
            rounded-xl bg-orange-600
            p-3 text-white
            hover:bg-orange-700
            disabled:opacity-40
          "
        >

          <Send size={18} />

        </button>
      )}

    </form>
  );
}
