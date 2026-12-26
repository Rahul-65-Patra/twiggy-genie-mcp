"use client";

import Link from "next/link";

import {
  Radio,
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  WifiOff,
  Loader2,
  ArrowUpRight
} from "lucide-react";

import OrderTimeline from "./OrderTimeline";

import {
  useOrderStream
} from "@/hooks/useOrderStream";

import type {
  OrderStatus
} from "@/lib/types";

interface Props {
  orderId: string;
  token: string | null;
  initialStatus?: OrderStatus;
}

const STATUS_MESSAGES: Record<string, string> = {
  PLACED: "Your order has been placed!",
  ACCEPTED: "The restaurant accepted your order.",
  PREPARING: "Your delicious food is being prepared.",
  OUT_FOR_DELIVERY: "Your food is on its way!",
  DELIVERED: "Your food has been delivered!",
  CANCELLED: "Your order has been cancelled."
};

export default function LiveOrderTracker({
  orderId,
  token,
  initialStatus = "PLACED"
}: Props) {
  const {
    status,
    connection,
    lastUpdated
  } = useOrderStream(
    orderId,
    token,
    initialStatus
  );

  const delivered = status === "DELIVERED";

  const cancelled = status === "CANCELLED";

  const terminal = delivered || cancelled;

  const StatusIcon = delivered
    ? CheckCircle2
    : cancelled
      ? XCircle
      : Truck;

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-primary/5 p-4">

        <div className="flex items-center gap-3">

          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${delivered ? "bg-green-500/10 text-green-600" : cancelled ? "bg-red-500/10 text-red-600" : "bg-primary/10 text-primary"}`}>

            <StatusIcon size={23} />

          </div>

          <div>
            <h3 className="font-black">
              Live order tracking
            </h3>

            <p className="mt-1 text-xs text-muted">
              Updates automatically
            </p>
          </div>

        </div>

        {connection === "live" && !terminal && (
          <span className="flex items-center gap-2 rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-600">

            <Radio
              size={14}
              className="motion-safe:animate-pulse"
            />

            LIVE
          </span>
        )}

        {(connection === "connecting" ||
          connection === "reconnecting") && (
          <span className="flex items-center gap-2 text-xs text-muted">

            <Loader2
              size={14}
              className="animate-spin"
            />

            {connection === "connecting"
              ? "Connecting"
              : "Reconnecting"}
          </span>
        )}

        {connection === "offline" && (
          <span className="flex items-center gap-2 text-xs text-amber-600">
            <WifiOff size={14} />
            Offline
          </span>
        )}

      </div>

      <div className="p-4 sm:p-5">

        <p
          role="status"
          aria-live="polite"
          className={`text-sm font-bold ${delivered ? "text-green-600" : cancelled ? "text-red-600" : "text-primary"}`}
        >
          {STATUS_MESSAGES[status] ?? status}
        </p>

        <p className="mt-2 break-all text-xs text-muted">
          Order #{orderId}
        </p>

        <div className="mt-4">
          <OrderTimeline status={status} />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">

          <span className="flex items-center gap-2 text-xs text-muted">

            <Clock size={14} />

            {lastUpdated
              ? `Updated ${new Date(lastUpdated).toLocaleTimeString("en-IN")}`
              : "Waiting for live update"}

          </span>

          <Link
            href="/orders"
            className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            View all orders

            <ArrowUpRight size={14} />

          </Link>

        </div>

        <p className="mt-3 text-[11px] text-muted">
          Simulated delivery tracking.
          No real delivery is dispatched.
        </p>

      </div>

    </section>
  );
}