"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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
  Users,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

import DashboardShell from "@/components/layout/DashboardShell";
import CartPanel from "@/components/commerce/CartPanel";

import QuickSuggestions from "@/components/QuickSuggestions";
import LanguageSelector from "@/components/LanguageSelector";
import SmartRecommendations from "@/components/SmartRecommendations";
import GroupOrder from "@/components/GroupOrder";
import PreferenceMemory from "@/components/genie/PreferenceMemory";

import { getLanguage, type LanguageId } from "@/lib/languages";

import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

// ==========================================
// DEFAULT SUGGESTIONS
// ==========================================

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

// ==========================================
// GENIE CHAT COMPONENT
// ==========================================

export default function GenieChat({ token }: { token: string }) {
  const { user } = useAuth();

  const { count, refresh } = useCart();

  // ========================================
  // STATE
  // ========================================

  const [cartOpen, setCartOpen] = useState(false);

  const [language, setLanguage] = useState<LanguageId>("en");

  const [showGroupOrder, setShowGroupOrder] = useState(false);

  const [preferenceRefreshKey, setPreferenceRefreshKey] = useState(0);

  const selectedLanguage = getLanguage(language);

  const bottomRef = useRef<HTMLDivElement>(null);

  const pendingSent = useRef(false);

  // ========================================
  // AI CHAT TRANSPORT
  // ========================================

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    [token],
  );

  // ========================================
  // AI SDK CHAT HOOK
  // ========================================

  const { messages, sendMessage, setMessages, status, error, stop } = useChat({
    transport,

    onFinish: () => {
      void refresh();
    },
  });

  const isBusy = status === "submitted" || status === "streaming";

  // ========================================
  // SEND MESSAGE WITH LANGUAGE PREFERENCE
  // ========================================

  const sendGeniePrompt = useCallback(
    async (prompt: string) => {
      if (!prompt.trim() || isBusy) {
        return;
      }

      await sendMessage(
        {
          text: prompt.trim(),
        },
        {
          body: {
            language,
          },
        },
      );
    },
    [sendMessage, language, isBusy],
  );

  // ========================================
  // HANDLE PENDING PROMPT
  // ========================================

  useEffect(() => {
    if (pendingSent.current || isBusy) {
      return;
    }

    pendingSent.current = true;

    const pending = sessionStorage.getItem("twiggy_pending_prompt");

    if (pending?.trim()) {
      sessionStorage.removeItem("twiggy_pending_prompt");

      void sendGeniePrompt(pending);
    }
  }, [sendGeniePrompt, isBusy]);

  // ========================================
  // AUTO SCROLL
  // ========================================

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: isBusy ? "auto" : "smooth",
    });
  }, [messages, isBusy]);

  // ========================================
  // NORMAL CHAT INPUT HANDLER
  // ========================================

  function send(text: string) {
    void sendGeniePrompt(text);
  }

  // ========================================
  // RESET CHAT
  // ========================================

  function reset() {
    if (isBusy) return;

    setMessages([]);
    setShowGroupOrder(false);
    setPreferenceRefreshKey(previous => previous + 1);
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <DashboardShell rightPanel={<CartPanel />} onNewChat={reset}>
      <div className="flex h-[calc(100dvh-145px)] flex-col lg:h-[calc(100dvh-72px)]">
        {/* =================================
            CHAT HEADER
        ================================= */}

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-4 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-[#182c23] p-3 text-white">
              <Sparkles size={22} />
            </div>

            <div>
              <h1 className="font-black text-foreground">Genie AI</h1>

              <p className="mt-1 text-xs text-muted">
                Your personalised food assistant
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* LANGUAGE SELECTOR */}

            <LanguageSelector value={language} onChange={setLanguage} />

            {/* MOBILE CART BUTTON */}

            <button
              type="button"
              aria-label="Open shopping cart"
              onClick={() => setCartOpen(true)}
              className="btn-secondary !p-3 xl:hidden"
            >
              <ShoppingBag size={19} />
              {count}
            </button>

            {/* NEW CHAT BUTTON */}

            <button
              type="button"
              onClick={reset}
              disabled={isBusy}
              className="hidden rounded-xl border border-border px-3 py-2 text-xs transition hover:bg-background disabled:opacity-50 sm:block lg:hidden"
            >
              New chat
            </button>
          </div>
        </header>

        {/* =================================
            MESSAGE AREA
        ================================= */}

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7">
          <div className="mx-auto max-w-3xl space-y-6">
            {/* =============================
                EMPTY CHAT SCREEN
            ============================= */}

            {messages.length === 0 && (
              <div className="animate-enter space-y-8 pb-8 pt-8 sm:pt-12">
                {/* WELCOME SECTION */}

                <div className="text-center">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[32px] bg-orange-500/10 text-primary">
                    <Sparkles size={44} />
                  </div>

                  <p className="mt-7 text-sm font-semibold text-primary">
                    Hello, {user?.name.split(" ")[0] ?? "foodie"}!
                  </p>

                  <h2 className="mt-3 text-4xl font-black tracking-tight text-foreground sm:text-5xl">
                    What are you craving?
                  </h2>

                  <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                    Discover delicious food that fits your preferences. Tell me
                    what you would like to eat today.
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Language:{" "}
                    {String(selectedLanguage?.id ?? language).toUpperCase()}
                  </div>
                </div>

                {/* =========================
                    EXISTING SUGGESTIONS
                ========================= */}

                <div className="grid gap-4 text-left sm:grid-cols-2">
                  {suggestions.map((item) => (
                    <button
                      type="button"
                      key={item.title}
                      disabled={isBusy}
                      onClick={() => void sendGeniePrompt(item.prompt)}
                      className="surface-card group p-5 text-left transition hover:-translate-y-1 hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div className="inline-flex rounded-xl bg-orange-500/10 p-3 text-primary">
                        <item.icon size={21} />
                      </div>

                      <h3 className="mt-4 font-bold text-foreground">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-muted">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>

                {/* =========================
                    SMART RECOMMENDATIONS
                ========================= */}

                <div className="mx-auto w-full max-w-3xl space-y-5">
                  <SmartRecommendations
  onSelect={sendGeniePrompt}
  disabled={isBusy}
/>

                  {/* QUICK SUGGESTIONS */}

                  <QuickSuggestions
                    onSelect={sendGeniePrompt}
                    disabled={isBusy}
                  />

                  {/* PERSONALIZED PREFERENCE MEMORY */}

                  <div className="mt-6 w-full">
                    <PreferenceMemory
                      token={token}
                      disabled={isBusy}
                      refreshKey={preferenceRefreshKey}
                      onSelect={(prompt) => {
                        void sendGeniePrompt(prompt);
                      }}
                    />
                  </div>

                  {/* GROUP MEAL PLANNER */}

                  <div className="space-y-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setShowGroupOrder((value) => !value)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition hover:border-primary hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {showGroupOrder ? <X size={18} /> : <Users size={18} />}

                      {showGroupOrder
                        ? "Close group planner"
                        : "Plan a group meal"}
                    </button>

                    {showGroupOrder && (
                      <div className="animate-enter">
                        <GroupOrder
                          onSubmit={(prompt) => {
                            if (isBusy) return;

                            setShowGroupOrder(false);

                            void sendGeniePrompt(prompt);
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* =============================
                CHAT MESSAGES
            ============================= */}

            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                token={token}
                onOrderPlaced={() => {
                  void refresh();
                }}
                 locale={selectedLanguage.locale}
              />
            ))}

            {/* =============================
                LOADING INDICATOR
            ============================= */}

            {isBusy && (
              <div
                role="status"
                className="flex items-center gap-3 text-sm text-muted"
              >
                <Loader2 size={18} className="animate-spin text-primary" />
                Genie is working on your request...
              </div>
            )}

            {/* =============================
                ERROR MESSAGE
            ============================= */}

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"
              >
                <p className="font-semibold">Something went wrong</p>

                <p className="mt-1">{error.message}</p>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>

        {/* =================================
            CHAT INPUT
        ================================= */}

        <footer className="border-t border-border bg-background p-4">
          <div className="mx-auto max-w-3xl">
            <ChatInput
              onSend={send}
              onStop={() => void stop()}
              busy={isBusy}
              locale={selectedLanguage.locale}
            />

            <p className="mt-3 text-center text-[11px] text-muted">
              AI can make mistakes. Review meal details and allergen information
              before confirming.
            </p>
          </div>
        </footer>
      </div>

      {/* ===================================
          MOBILE CART DRAWER
      =================================== */}

      {cartOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end xl:hidden">
          <button
            type="button"
            aria-label="Close cart overlay"
            className="absolute inset-0 bg-black/40"
            onClick={() => setCartOpen(false)}
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="relative h-full w-full max-w-sm overflow-y-auto bg-surface shadow-2xl"
          >
            <div className="flex justify-end p-3">
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setCartOpen(false)}
                className="rounded-xl border border-border p-2 text-foreground"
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
