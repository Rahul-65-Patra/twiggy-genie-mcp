
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useChat } from "@ai-sdk/react";

import { DefaultChatTransport } from "ai";

import {
  Sparkles,
  Leaf,
  Wallet,
  Utensils,
  ShoppingBag,
  Loader2,
  X,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import { useCart } from "@/context/CartContext";

import DashboardShell from
  "@/components/layout/DashboardShell";

import CartPanel from
  "@/components/commerce/CartPanel";

import ChatMessage from "./ChatMessage";

import ChatInput from "./ChatInput";

const suggestions = [
  {
    icon: Leaf,
    title: "Something healthy",
    prompt: "Find a vegetarian lunch under ₹400.",
  },
  {
    icon: Wallet,
    title: "Budget-friendly meals",
    prompt: "Find a meal within my saved budget.",
  },
  {
    icon: Utensils,
    title: "Explore local food",
    prompt: "Suggest popular food in my city.",
  },
  {
    icon: ShoppingBag,
    title: "Review my cart",
    prompt: "Show my current cart.",
  },
];

export default function GenieChat({
  token,
}: {
  token: string;
}) {

  const { user } = useAuth();

  const { count, refresh } = useCart();

  const [cartOpen, setCartOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () => new DefaultChatTransport({
      api: "/api/chat",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  const {
    messages,
    sendMessage,
    setMessages,
    status,
    error,
    stop,
  } = useChat({
    transport,

    onFinish: () => {
      void refresh();
    },
  });

  const busy =
    status === "submitted" ||
    status === "streaming";

  const pendingSent = useRef(false);

  useEffect(() => {

    if (pendingSent.current) return;

    pendingSent.current = true;

    const pending = sessionStorage.getItem(
      "twiggy_pending_prompt"
    );

    if (pending) {

      sessionStorage.removeItem(
        "twiggy_pending_prompt"
      );

      void sendMessage({ text: pending });
    }

  }, [sendMessage]);

  useEffect(() => {

    bottomRef.current?.scrollIntoView({
      behavior: busy ? "auto" : "smooth",
    });

  }, [messages, busy]);

  function send(text: string) {

    if (!busy && text.trim()) {
      void sendMessage({ text: text.trim() });
    }
  }

  function reset() {

    if (busy) return;

    setMessages([]);
  }

  return (

    <DashboardShell
      rightPanel={<CartPanel />}
      onNewChat={reset}
    >

      <div className="flex h-[calc(100dvh-145px)] flex-col lg:h-[calc(100dvh-72px)]">

        <header className="flex items-center justify-between gap-3 border-b border-border bg-surface px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="rounded-2xl bg-[#182c23] p-3 text-white">
              <Sparkles size={22} />
            </div>

            <div>

              <h1 className="font-black">
                Genie AI
              </h1>

              <p className="mt-1 text-xs text-muted">
                Your personalised food assistant
              </p>

            </div>

          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="btn-secondary !p-3 xl:hidden"
          >
            <ShoppingBag size={19} />
            {count}
          </button>

          <button
            onClick={reset}
            disabled={busy}
            className="hidden rounded-xl border border-border px-3 py-2 text-xs sm:block lg:hidden"
          >
            New chat
          </button>

        </header>

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7">

          <div className="mx-auto max-w-3xl space-y-6">

            {messages.length === 0 && (

              <div className="animate-enter py-12 text-center">

                <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[32px] bg-orange-500/10 text-primary">

                  <Sparkles size={44} />

                </div>

                <p className="mt-7 text-sm font-semibold text-primary">
                  Hello, {user?.name.split(" ")[0] ?? "foodie"}!
                </p>

                <h2 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
                  What are you craving?
                </h2>

                <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                  Discover delicious food that fits your
                  preferences. Tell me what you would like
                  to eat today.
                </p>

                <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">

                  {suggestions.map(item => (

                    <button
                      key={item.title}
                      onClick={() => send(item.prompt)}
                      className="surface-card group p-5 text-left hover:-translate-y-1 hover:border-primary"
                    >

                      <div className="inline-flex rounded-xl bg-orange-500/10 p-3 text-primary">
                        <item.icon size={21} />
                      </div>

                      <h3 className="mt-4 font-bold">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-muted">
                        {item.prompt}
                      </p>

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
                onOrderPlaced={() => {
                  void refresh();
                }}
              />

            ))}

            {busy && (

              <div className="flex items-center gap-3 text-sm text-muted">

                <Loader2
                  size={18}
                  className="animate-spin text-primary"
                />

                Genie is working on your request...

              </div>

            )}

            {error && (

              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-500/10 p-4 text-sm text-red-600"
              >
                {error.message}
              </div>

            )}

            <div ref={bottomRef} />

          </div>

        </div>

        <footer className="border-t border-border bg-background p-4">

          <div className="mx-auto max-w-3xl">

            <ChatInput
              onSend={send}
              onStop={() => void stop()}
              busy={busy}
            />

            <p className="mt-3 text-center text-[11px] text-muted">
              AI can make mistakes. Review meal details
              and allergen information before confirming.
            </p>

          </div>

        </footer>

      </div>

      {cartOpen && (

        <div className="fixed inset-0 z-[60] flex justify-end xl:hidden">

          <button
            aria-label="Close cart overlay"
            className="absolute inset-0 bg-black/40"
            onClick={() => setCartOpen(false)}
          />

          <section
            role="dialog"
            aria-label="Shopping cart"
            className="relative h-full w-full max-w-sm overflow-y-auto bg-surface shadow-2xl"
          >

            <div className="flex justify-end p-3">

              <button
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                className="rounded-xl border border-border p-2"
              >
                <X size={20} />
              </button>

            </div>

            <CartPanel />

          </section>

        </div>

      )}

    </DashboardShell>
  );
}
