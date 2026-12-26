
"use client";

import {
  Check,
  ClipboardCheck,
  Store,
  CookingPot,
  Truck,
  PackageCheck,
  XCircle,
  Clock
} from "lucide-react";

import type { OrderStatus } from "@/lib/types";

// ======================================
// ORDER TRACKING STAGES
// ======================================

const stages = [
  {
    status: "PLACED",
    label: "Order placed",
    icon: ClipboardCheck
  },
  {
    status: "ACCEPTED",
    label: "Accepted",
    icon: Store
  },
  {
    status: "PREPARING",
    label: "Preparing",
    icon: CookingPot
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for delivery",
    icon: Truck
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    icon: PackageCheck
  }
] as const;

// ======================================
// COMPONENT PROPS
// ======================================

interface Props {
  status: OrderStatus;
}

// ======================================
// ORDER TIMELINE COMPONENT
// ======================================

export default function OrderTimeline({
  status
}: Props) {

  const normalizedStatus =
    String(status).toUpperCase();

  const isDelivered =
    normalizedStatus === "DELIVERED";

  const isCancelled =
    normalizedStatus === "CANCELLED" ||
    normalizedStatus === "CANCELED";

  // ======================================
  // CANCELLED ORDER
  // ======================================

  if (isCancelled) {

    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm font-semibold text-red-600 dark:text-red-400"
      >
        <XCircle
          size={22}
          className="shrink-0"
        />

        Order cancelled
      </div>
    );
  }

  // ======================================
  // FIND CURRENT STAGE
  // ======================================

  const current = stages.findIndex(
    item => item.status === normalizedStatus
  );

  // ======================================
  // UNKNOWN STATUS
  // ======================================

  if (current === -1) {

    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm text-muted"
      >
        <Clock size={20} />

        Order status:{" "}
        {normalizedStatus.replaceAll("_", " ")}
      </div>
    );
  }

  // ======================================
  // TIMELINE UI
  // ======================================

  return (

    <div className="w-full py-4">

      <ol
        aria-label="Order delivery progress"
        className="grid grid-cols-1 gap-0 sm:grid-cols-5"
      >

        {stages.map((stage, index) => {

          const complete =
            isDelivered || index < current;

          const active =
            !isDelivered && index === current;

          const pending =
            !complete && !active;

          const isLast =
            index === stages.length - 1;

          const lineComplete =
            isDelivered || index < current;

          const lineActive =
            !isDelivered && index === current;

          const StageIcon = stage.icon;

          return (

            <li
              key={stage.status}
              aria-current={
                active ? "step" : undefined
              }
              className="relative flex min-w-0 items-start gap-4 pb-8 last:pb-0 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center"
            >

              {/* DESKTOP CONNECTING LINE */}

              {!isLast && (

                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-[22px] hidden h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 sm:block"
                >

                  {/* Completed green line */}

                  <div
                    className={`absolute inset-y-0 left-0 rounded-full bg-green-500 transition-all duration-700 ease-in-out motion-reduce:transition-none ${
                      lineComplete
                        ? "w-full"
                        : "w-0"
                    }`}
                  />

                  {/* Moving orange light */}

                  {lineActive && (

                    <div className="absolute inset-0 overflow-hidden rounded-full bg-orange-500/10">

                      <div className="timeline-light-horizontal absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-orange-500 to-transparent" />

                    </div>

                  )}

                </div>

              )}

              {/* MOBILE CONNECTING LINE */}

              {!isLast && (

                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-[22px] top-6 w-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden"
                  style={{
                    height: "100%"
                  }}
                >

                  {/* Completed green line */}

                  <div
                    className={`absolute left-0 top-0 w-full rounded-full bg-green-500 transition-all duration-700 ease-in-out motion-reduce:transition-none ${
                      lineComplete
                        ? "h-full"
                        : "h-0"
                    }`}
                  />

                  {/* Moving orange light */}

                  {lineActive && (

                    <div className="absolute inset-0 overflow-hidden rounded-full bg-orange-500/10">

                      <div className="timeline-light-vertical absolute left-0 top-0 h-1/2 w-full rounded-full bg-gradient-to-b from-transparent via-orange-500 to-transparent" />

                    </div>

                  )}

                </div>

              )}

              {/* STAGE ICON */}

              <div
                className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-500 ease-in-out motion-reduce:transition-none ${
                  complete
                    ? "bg-green-500 text-white ring-4 ring-green-500/10"
                    : active
                      ? "bg-orange-600 text-white ring-4 ring-orange-500/20 shadow-lg shadow-orange-500/20"
                      : "bg-slate-100 text-slate-400 ring-4 ring-slate-100/50 dark:bg-slate-800 dark:text-slate-500 dark:ring-slate-800/50"
                }`}
              >

                {/* Active stage glowing effect */}

                {active && (

                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-orange-500/20 motion-safe:animate-ping"
                  />

                )}

                {/* Completed stage check */}

                {complete ? (

                  <Check
                    size={23}
                    strokeWidth={3}
                    className="relative z-10"
                    aria-hidden="true"
                  />

                ) : (

                  <StageIcon
                    size={21}
                    strokeWidth={2}
                    className="relative z-10"
                    aria-hidden="true"
                  />

                )}

              </div>

              {/* STAGE LABEL */}

              <div className="flex min-w-0 flex-col items-start gap-1 pt-1 sm:items-center sm:pt-0">

                <span
                  className={`text-xs font-bold transition-colors duration-500 ${
                    complete
                      ? "text-green-600 dark:text-green-400"
                      : active
                        ? "text-orange-600 dark:text-orange-400"
                        : "text-muted"
                  }`}
                >
                  {stage.label}
                </span>

                {complete && (

                  <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                    Completed
                  </span>

                )}

                {active && (

                  <span className="text-[10px] font-medium text-orange-500">
                    In progress
                  </span>

                )}

                {pending && (

                  <span className="text-[10px] text-muted">
                    Pending
                  </span>

                )}

              </div>

            </li>
          );
        })}

      </ol>

    </div>
  );
}
