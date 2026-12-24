
"use client";

import { useState } from "react";

import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

import { useCart } from "@/context/CartContext";

import { useAuth } from "@/context/AuthContext";

import {
  api,
  money,
  errorMessage,
} from "@/lib/api";

import { ENDPOINTS } from "@/lib/commerce";

import OrderConfirmation from
  "@/components/genie/OrderConfirmation";

import type {
  OrderPreview
} from "@/lib/ai/types";

export default function CartPanel() {

  const {
    cart,
    count,
    busy,
    loading,
    error,
    refresh,
    update,
  } = useCart();

  const { user, token } = useAuth();

  const [preview, setPreview] =
    useState<OrderPreview | null>(null);

  const [previewBusy, setPreviewBusy] =
    useState(false);

  const budget = cart?.budgetLimit == null
    ? user?.budget ?? 500
    : Math.min(
        cart.budgetLimit,
        user?.budget ?? cart.budgetLimit
      );

  const total = cart?.total ?? 0;

  const percentage = budget > 0
    ? Math.min(100, total / budget * 100)
    : 100;

  async function reviewOrder() {

    if (!token || previewBusy) return;

    setPreviewBusy(true);

    try {

      const result = await api<any>(
        ENDPOINTS.preview,
        { method: "POST", body: "{}" },
        token
      );

      const data = result.preview ?? result;

      const total =
        data.total ??
        data.grandTotal ??
        data.totals?.total;

      if (
        typeof data.confirmationId !== "string" ||
        typeof total !== "number"
      ) {
        throw new Error("Invalid order preview");
      }

      setPreview({
        ...data,
        total,
        requiresExtraConfirmation:
          Boolean(data.requiresExtraConfirmation),
      });

    } catch (error) {

      toast.error(errorMessage(error));

    } finally {

      setPreviewBusy(false);
    }
  }

  async function changeQuantity(
    dishId: string,
    quantity: number
  ) {
    setPreview(null);
    await update(dishId, quantity);
  }

  return (

    <div className="p-5">

      <div className="flex items-center justify-between">

        <div>
          <h2 className="flex items-center gap-2 text-xl font-black">
            <ShoppingBag size={21} />
            Your cart
          </h2>

          <p className="mt-2 text-xs text-muted">
            {count} items
          </p>
        </div>

        <button
          aria-label="Refresh cart"
          onClick={() => void refresh()}
          className="rounded-xl border border-border p-2"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
        </button>

      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-500/10 p-3 text-xs text-red-600">
          {error}
        </p>
      )}

      {!cart && loading && (
        <div className="py-10 text-center">
          <Loader2 className="mx-auto animate-spin text-primary" />
        </div>
      )}

      {cart && cart.items.length === 0 && (

        <div className="py-12 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-500/10 text-primary">
            <ShoppingBag size={35} />
          </div>

          <h3 className="mt-5 font-bold">
            Your cart is empty
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            Ask Genie to find something delicious
            or explore the restaurant menus.
          </p>

        </div>

      )}

      {cart && cart.items.length > 0 && (

        <>

          <div className="mt-6 space-y-4">

            {cart.items.map(item => (

              <article
                key={item.dishId}
                className="rounded-2xl border border-border p-3"
              >

                <div className="flex gap-3">

                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-3xl">
                    🍲
                  </div>

                  <div className="min-w-0 flex-1">

                    <h3 className="text-sm font-bold">
                      {item.name}
                    </h3>

                    <p className="mt-1 text-sm font-semibold text-primary">
                      {money(item.unitPrice * item.quantity)}
                    </p>

                  </div>

                  <button
                    disabled={busy}
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      void changeQuantity(item.dishId, 0)
                    }
                    className="text-muted hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>

                </div>

                <div className="mt-3 flex items-center justify-end">

                  <div className="flex items-center gap-3 rounded-lg border border-border p-1">

                    <button
                      disabled={busy}
                      aria-label="Decrease quantity"
                      onClick={() =>
                        void changeQuantity(
                          item.dishId,
                          item.quantity - 1
                        )
                      }
                      className="p-1"
                    >
                      <Minus size={15} />
                    </button>

                    <span className="text-sm font-bold">
                      {item.quantity}
                    </span>

                    <button
                      disabled={busy || item.quantity >= 100}
                      aria-label="Increase quantity"
                      onClick={() =>
                        void changeQuantity(
                          item.dishId,
                          item.quantity + 1
                        )
                      }
                      className="p-1 text-primary"
                    >
                      <Plus size={15} />
                    </button>

                  </div>

                </div>

              </article>

            ))}

          </div>

          <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">

            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{money(cart.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted">Delivery fee</span>
              <span>{money(cart.deliveryFee)}</span>
            </div>

            <div className="flex justify-between border-t border-border pt-4 text-xl font-black">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>

          </div>

          <div className="mt-6 rounded-2xl border border-border p-4">

            <div className="flex justify-between text-xs">
              <span className="text-muted">Meal budget</span>
              <span className="font-bold">{money(budget)}</span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">

              <div
                style={{ width: `${percentage}%` }}
                className={`h-full rounded-full transition-all ${
                  total > budget
                    ? "bg-red-500"
                    : "bg-green-500"
                }`}
              />

            </div>

            <p className={`mt-3 text-xs font-semibold ${
              total > budget
                ? "text-red-600"
                : "text-green-600"
            }`}>

              {total > budget
                ? `${money(total - budget)} over budget`
                : `${money(budget - total)} remaining`}

            </p>

          </div>

          <button
            disabled={
              busy ||
              previewBusy ||
              Boolean(error) ||
              total > budget
            }
            onClick={() => void reviewOrder()}
            className="btn-primary mt-5 w-full"
          >

            {previewBusy
              ? <Loader2 size={18} className="animate-spin" />
              : <ShieldCheck size={18} />}

            Review order

          </button>

        </>

      )}

      {preview && token && (

        <OrderConfirmation
          key={preview.confirmationId}
          preview={preview}
          token={token}
          onPlaced={() => {
            setPreview(null);
            void refresh();
            toast.success("Order placed successfully");
          }}
        />

      )}

      <p className="mt-5 text-center text-xs leading-5 text-muted">
        Final checkout requires your approval.
        All orders are simulated.
      </p>

    </div>
  );
}
