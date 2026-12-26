"use client";

import {
  useEffect,
  useState
} from "react";

import {
  Sparkles,
  Heart,
  History,
  ArrowUpRight,
  ShoppingBag,
  Loader2,
  ShieldCheck
} from "lucide-react";

import {
  api,
  money
} from "@/lib/api";

import {
  parsePreferenceMemory
} from "@/lib/ai/preference-memory";

import type {
  PreferenceMemory as Memory
} from "@/lib/ai/preference-memory";

interface Props {
  token: string | null;

  onSelect: (
    prompt: string
  ) => void;

  disabled?: boolean;

  refreshKey?: number;
}

export default function PreferenceMemory({
  token,
  onSelect,
  disabled = false,
  refreshKey = 0
}: Props) {

  const [memory, setMemory] =
    useState<Memory | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const controller =
      new AbortController();

    let disposed = false;

    setMemory(null);

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);

    async function load() {
      try {
        const response = await api(
          "/api/orders/preferences",
          {
            signal: controller.signal
          },
          token
        );

        if (!disposed) {
          setMemory(
            parsePreferenceMemory(
              response
            )
          );
        }

      } catch {
        if (!disposed) {
          setMemory(null);
        }

      } finally {
        if (!disposed) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      disposed = true;
      controller.abort();
    };

  }, [token, refreshKey]);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-surface p-4 text-xs text-muted">

        <Loader2
          size={16}
          className="animate-spin text-primary"
        />

        Finding your favorites...

      </div>
    );
  }

  if (
    !memory?.hasHistory ||
    memory.favoriteDishes.length === 0
  ) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm">

      {/* HEADER */}

      <div className="flex items-center gap-3 border-b border-border bg-primary/5 p-5">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">

          <Sparkles size={25} />

        </div>

        <div className="min-w-0">

          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">
            Personalized for you
          </p>

          <h2 className="mt-1 text-lg font-black">
            Your favorites
          </h2>

          <p className="mt-1 text-xs text-muted">
            Inspired by your previous orders
          </p>

        </div>

      </div>

      <div className="space-y-4 p-4 sm:p-5">

        {/* STATISTICS */}

        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-2xl border border-border bg-background p-3">

            <div className="flex items-center gap-2 text-xs text-muted">

              <History
                size={15}
                className="text-primary"
              />

              Past orders

            </div>

            <p className="mt-2 text-2xl font-black">

              {memory.analyzedOrders}

            </p>

          </div>

          <div className="rounded-2xl border border-border bg-background p-3">

            <div className="flex items-center gap-2 text-xs text-muted">

              <ShoppingBag
                size={15}
                className="text-primary"
              />

              Average order

            </div>

            <p className="mt-2 text-xl font-black">

              {money(
                memory.averageOrderValue
              )}

            </p>

          </div>

        </div>

        {/* FAVORITE DISHES */}

        <div className="space-y-3">

          {memory.favoriteDishes
            .slice(0, 3)
            .map((dish, index) => (

              <button
                key={dish.dishId}
                type="button"
                disabled={disabled}

                onClick={() => onSelect(
                  `Check the current availability and price of my previously ordered dish ${dish.dishId} from restaurant ${dish.restaurantId}. Verify my current diet, allergens and budget before recommending it. Do not place an order without my confirmation.`
                )}

                className="group flex w-full items-center gap-3 rounded-2xl border border-border bg-background p-3 text-left transition-all duration-300 hover:border-primary/40 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
              >

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">

                  <Heart
                    size={21}
                    fill={
                      index === 0
                        ? "currentColor"
                        : "none"
                    }
                  />

                </div>

                <div className="min-w-0 flex-1">

                  <div className="flex flex-wrap items-center gap-2">

                    <p className="break-words text-sm font-bold">

                      {dish.name}

                    </p>

                    {index === 0 && (

                      <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-[9px] font-bold text-orange-600 dark:text-orange-400">

                        Top pick

                      </span>

                    )}

                  </div>

                  <p className="mt-1 text-xs text-muted">

                    Ordered{" "}
                    {dish.orderCount}{" "}
                    {dish.orderCount === 1
                      ? "time"
                      : "times"}

                  </p>

                </div>

                <ArrowUpRight
                  size={18}
                  className="shrink-0 text-muted transition-colors group-hover:text-primary"
                />

              </button>

            ))}

        </div>

        {/* SAFETY NOTICE */}

        <div className="flex items-start gap-2 rounded-xl bg-emerald-500/5 p-3">

          <ShieldCheck
            size={17}
            className="shrink-0 text-emerald-600"
          />

          <p className="text-[11px] leading-relaxed text-muted">

            Genie checks current prices,
            availability, dietary preferences
            and allergens before recommending
            your favorites.

          </p>

        </div>

      </div>

    </section>
  );
}