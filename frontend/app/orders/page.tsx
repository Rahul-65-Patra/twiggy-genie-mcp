
"use client";

import { useEffect, useState, useCallback } from "react";

import Link from "next/link";

import {
  Package,
  RefreshCw,
  Loader2,
  AlertTriangle,
} from "lucide-react";

import { toast } from "sonner";

import DashboardShell from
  "@/components/layout/DashboardShell";

import OrderTimeline from
  "@/components/commerce/OrderTimeline";

import { useAuth } from "@/context/AuthContext";

import { getOrders } from "@/lib/commerce";

import { money, errorMessage } from "@/lib/api";

import type { Order } from "@/lib/types";

export default function OrdersPage() {

  const { token } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [cancelId, setCancelId] =
    useState<string | null>(null);

  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {

    if (!token) return;

    try {

      const result = await getOrders(token);

      setOrders(result);
      setError("");

    } catch (error) {

      setError(errorMessage(error));

    } finally {

      setLoading(false);
    }

  }, [token]);

  useEffect(() => {

    void refresh();

    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 5000);

    return () => window.clearInterval(timer);

  }, [refresh]);

  async function cancelOrder() {

    if (!token || !cancelId || busy) return;

    setBusy(true);

    try {

      const response = await fetch(
        "/api/checkout",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            action: "cancel",
            orderId: cancelId,
            confirmed: true,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : result.error?.message ??
              result.message ??
              "Cancellation failed"
        );
      }

      toast.success("Order cancelled");

      setCancelId(null);

      await refresh();

    } catch (error) {

      toast.error(errorMessage(error));

    } finally {

      setBusy(false);
    }
  }

  return (

    <DashboardShell>

      <div className="mx-auto max-w-5xl p-5 sm:p-8">

        <div className="flex items-center justify-between gap-4">

          <div>

            <p className="text-sm font-bold text-primary">
              Your activity
            </p>

            <h1 className="mt-2 text-4xl font-black">
              My orders
            </h1>

            <p className="mt-3 text-muted">
              Review and track your food orders.
            </p>

          </div>

          <button
            onClick={() => void refresh()}
            className="btn-secondary"
          >
            <RefreshCw size={18} />
            <span className="hidden sm:inline">
              Refresh
            </span>
          </button>

        </div>

        {loading ? (

          <Loader2
            size={32}
            className="mx-auto mt-20 animate-spin text-primary"
          />

        ) : error ? (

          <p className="mt-8 rounded-xl bg-red-500/10 p-4 text-red-600">
            {error}
          </p>

        ) : orders.length === 0 ? (

          <div className="surface-card mt-10 py-16 text-center">

            <Package
              size={52}
              className="mx-auto text-primary"
            />

            <h2 className="mt-5 text-2xl font-black">
              No orders yet
            </h2>

            <p className="mt-3 text-muted">
              Your first delicious meal awaits.
            </p>

            <Link
              href="/chat"
              className="btn-primary mt-6"
            >
              Ask Genie
            </Link>

          </div>

        ) : (

          <div className="mt-8 space-y-6">

            {orders.map(order => (

              <article
                key={order.orderId}
                className="surface-card p-5 sm:p-7"
              >

                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div>

                    <h2 className="font-black">
                      #{order.orderId}
                    </h2>

                    <p className="mt-2 text-xs text-muted">
                      {new Date(order.createdAt)
                        .toLocaleString("en-IN")}
                    </p>

                  </div>

                  <div className="text-right">

                    <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-primary">
                      {order.status.replaceAll("_", " ")}
                    </span>

                    <p className="mt-3 text-xl font-black">
                      {money(order.total)}
                    </p>

                  </div>

                </div>

                <div className="my-6 space-y-3 border-y border-border py-5">

                  {order.items.map(item => (

                    <div
                      key={item.dishId}
                      className="flex justify-between gap-4 text-sm"
                    >
                      <span>
                        {item.quantity} × {item.name}
                      </span>

                      <span className="font-semibold">
                        {money(item.quantity * item.unitPrice)}
                      </span>
                    </div>

                  ))}

                </div>

                <OrderTimeline status={order.status} />

                {["PLACED", "ACCEPTED"].includes(order.status) && (

                  <button
                    onClick={() => setCancelId(order.orderId)}
                    className="mt-6 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600"
                  >
                    Cancel order
                  </button>

                )}

              </article>

            ))}

          </div>

        )}

      </div>

      {cancelId && (

        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-5">

          <section
            role="alertdialog"
            aria-label="Confirm order cancellation"
            className="surface-card w-full max-w-md p-7"
          >

            <AlertTriangle
              size={36}
              className="text-red-500"
            />

            <h2 className="mt-4 text-2xl font-black">
              Cancel this order?
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted">
              You are about to cancel order #{cancelId}.
              This action cannot be undone.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">

              <button
                disabled={busy}
                onClick={() => setCancelId(null)}
                className="btn-secondary"
              >
                Keep order
              </button>

              <button
                disabled={busy}
                onClick={() => void cancelOrder()}
                className="rounded-xl bg-red-600 px-4 py-3 font-semibold text-white"
              >
                {busy ? "Cancelling..." : "Confirm cancel"}
              </button>

            </div>

          </section>

        </div>

      )}

    </DashboardShell>
  );
}
