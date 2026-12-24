
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import {
  useChat
} from "@ai-sdk/react";

import {
  DefaultChatTransport
} from "ai";

import {

  Bot,

  Utensils,

  Leaf,

  Wallet,

  ShoppingCart,

  RotateCcw,

  Loader2

} from "lucide-react";

import ChatMessage from "./ChatMessage";

import ChatInput from "./ChatInput";

interface Props {

  token: string;
}

const SUGGESTIONS = [

  {
    icon: Leaf,
    text: "Find vegetarian food under ₹400"
  },

  {
    icon: Wallet,
    text: "Suggest a budget-friendly lunch"
  },

  {
    icon: Utensils,
    text: "Find the best South Indian food"
  },

  {
    icon: ShoppingCart,
    text: "Show my current cart"
  }
];

export default function GenieChat({
  token
}: Props) {

  const bottomRef =
    useRef<HTMLDivElement>(null);

  const [latestOrder, setLatestOrder] =
    useState<unknown>(null);

  const transport = useMemo(

    () => new DefaultChatTransport({

      api: "/api/chat",

      headers: {

        Authorization:
          `Bearer ${token}`
      }
    }),

    [token]
  );

  const {

    messages,

    sendMessage,

    status,

    error,

    stop,

    setMessages

  } = useChat({
    transport
  });

  const busy =
    status === "submitted" ||
    status === "streaming";

  useEffect(() => {

    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });

  }, [messages, status]);

  function send(text: string) {

    if (busy || !text.trim()) {
      return;
    }

    void sendMessage({
      text: text.trim()
    });
  }

  function resetChat() {

    void stop();

    setMessages([]);

    setLatestOrder(null);
  }

  return (

    <div
      className="
        flex h-dvh flex-col
        bg-slate-50 text-slate-900
      "
    >

      {/* HEADER */}

      <header
        className="
          flex items-center justify-between
          border-b border-slate-200
          bg-white px-5 py-4
        "
      >

        <div className="flex items-center gap-3">

          <div
            className="
              rounded-xl bg-orange-600
              p-2.5 text-white
            "
          >

            <Bot size={25} />

          </div>

          <div>

            <h1 className="text-lg font-bold">
              Twiggy Genie
            </h1>

            <p className="text-xs text-slate-500">
              Your AI food ordering assistant
            </p>

          </div>

        </div>

        <button

          onClick={resetChat}

          disabled={busy}

          className="
            flex items-center gap-2
            rounded-lg border
            border-slate-200 px-3 py-2
            text-sm hover:bg-slate-100
            disabled:opacity-50
          "
        >

          <RotateCcw size={16} />

          New Chat

        </button>

      </header>

      {/* MESSAGE AREA */}

      <main
        className="
          flex-1 overflow-y-auto
          px-4 py-6
        "
      >

        <div
          className="
            mx-auto max-w-3xl
            space-y-6
          "
        >

          {messages.length === 0 && (

            <div
              className="
                flex flex-col items-center
                py-12 text-center
              "
            >

              <div
                className="
                  rounded-3xl bg-orange-100
                  p-5 text-orange-600
                "
              >

                <Bot size={48} />

              </div>

              <h2
                className="
                  mt-5 text-3xl font-bold
                "
              >

                What are you craving?

              </h2>

              <p
                className="
                  mt-3 max-w-md
                  text-sm text-slate-500
                "
              >

                Discover restaurants, find meals
                within your budget, and order
                through a simple conversation.

              </p>

              <div
                className="
                  mt-8 grid w-full gap-3
                  sm:grid-cols-2
                "
              >

                {SUGGESTIONS.map(item => (

                  <button

                    key={item.text}

                    onClick={() =>
                      send(item.text)
                    }

                    className="
                      flex items-center gap-3
                      rounded-xl border
                      border-slate-200
                      bg-white p-4 text-left
                      text-sm transition
                      hover:border-orange-400
                      hover:bg-orange-50
                    "
                  >

                    <item.icon
                      className="
                        h-5 w-5
                        shrink-0 text-orange-600
                      "
                    />

                    {item.text}

                  </button>
                ))}

              </div>

            </div>
          )}

          {messages.map(message => (

            <ChatMessage

              key={message.id}

              message={message}

              token={token}

              onOrderPlaced={
                setLatestOrder
              }
            />
          ))}

          {busy && (

            <div
              className="
                flex items-center gap-2
                text-sm text-slate-500
              "
            >

              <Loader2
                className="
                  h-4 w-4 animate-spin
                  text-orange-600
                "
              />

              Genie is working on your request...

            </div>
          )}

          {error && (

            <div
              className="
                rounded-xl border
                border-red-200 bg-red-50
                p-4 text-sm text-red-700
              "
            >

              {error.message ||
                "Something went wrong."}

            </div>
          )}

          {latestOrder !== null && (

            <div
              className="
                rounded-xl border
                border-green-200
                bg-green-50 p-4
                text-sm text-green-800
              "
            >

              Your order has been created.

              <pre
                className="
                  mt-2 max-h-40
                  overflow-auto text-xs
                "
              >

                {JSON.stringify(
                  latestOrder,
                  null,
                  2
                )}

              </pre>

            </div>
          )}

          <div ref={bottomRef} />

        </div>

      </main>

      {/* CHAT INPUT */}

      <footer
        className="
          border-t border-slate-200
          bg-slate-50 px-4 py-4
        "
      >

        <div className="mx-auto max-w-3xl">

          <ChatInput

            onSend={send}

            onStop={() => {
              void stop();
            }}

            busy={busy}
          />

          <p
            className="
              mt-2 text-center
              text-xs text-slate-500
            "
          >

            AI-powered simulated food ordering.
            Always review your order details.

          </p>

        </div>

      </footer>

    </div>
  );
}
