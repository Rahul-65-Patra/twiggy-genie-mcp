"use client";

import { useEffect, useState } from "react";

import {
  ReceiptText,
  Store,
  ChefHat,
  Bike,
  CheckCircle,
  XCircle,
  RefreshCw,
} from "lucide-react";

const steps = [
  {
    status: "PLACED",
    label: "Order placed",
    icon: ReceiptText,
  },
  {
    status: "ACCEPTED",
    label: "Restaurant accepted",
    icon: Store,
  },
  {
    status: "PREPARING",
    label: "Preparing your food",
    icon: ChefHat,
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for delivery",
    icon: Bike,
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    icon: CheckCircle,
  },
];

interface TrackedOrder {
  orderId: string;
  status: string;
  etaMinutes: number;
  total: number;
  createdAt: string;
}

interface LiveOrderTrackerProps {
  orderId: string;
  fetchOrder: (
    orderId: string
  ) => Promise<TrackedOrder>;
}

export default function LiveOrderTracker({
  orderId,
  fetchOrder,
}: LiveOrderTrackerProps) {
  const [order, setOrder] =
    useState<TrackedOrder | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    let timer: ReturnType<
      typeof setTimeout
    > | undefined;

    setOrder(null);
    setError("");

    async function load() {
      try {
        const data = await fetchOrder(orderId);

        if (!active) return;

        setOrder(data);
        setError("");

        if (
          data.status === "DELIVERED" ||
          data.status === "CANCELLED"
        ) {
          return;
        }
      } catch {
        if (!active) return;

        setError("Unable to refresh order status.");
      }

      if (active) {
        timer = setTimeout(load, 5000);
      }
    }

    void load();

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [orderId, fetchOrder]);

  if (!order) {
    return (
      <div className="rounded-2xl border
        border-border bg-surface p-5"
      >
        <RefreshCw
          className="mb-3 animate-spin text-primary"
          size={20}
        />

        <p className="text-sm text-muted">
          {error || "Loading order status..."}
        </p>
      </div>
    );
  }

  if (order.status === "CANCELLED") {
    return (
      <div className="rounded-2xl border
        border-red-500/20 bg-red-500/10 p-5"
      >
        <XCircle className="text-red-500" />

        <h3 className="mt-2 font-bold text-red-500">
          Order cancelled
        </h3>

        <p className="text-sm text-muted">
          {order.orderId}
        </p>
      </div>
    );
  }

  const currentStep = steps.findIndex(
    (step) => step.status === order.status
  );

  return (
    <div className="rounded-3xl border
      border-border bg-surface p-6 shadow-sm"
    >
      <p className="text-xs uppercase text-muted">
        Order #{order.orderId.slice(0, 8)}
      </p>

      <h2 className="mt-2 text-xl font-bold">
        {steps[currentStep]?.label || order.status}
      </h2>

      {order.status !== "DELIVERED" && (
        <p className="mt-1 text-sm text-muted">
          Original delivery estimate:
          {" "}{order.etaMinutes} minutes
        </p>
      )}

      <div className="my-5 flex gap-1">
        {steps.map((step, index) => (
          <div
            key={step.status}
            className={`h-1.5 flex-1 rounded-full ${
              index <= currentStep
                ? "bg-primary"
                : "bg-background"
            }`}
          />
        ))}
      </div>

      <div className="space-y-5">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div
              key={step.status}
              className="flex items-center gap-3"
            >
              <div
                className={`rounded-full p-3 ${
                  index <= currentStep
                    ? "bg-orange-500/10 text-orange-500"
                    : "bg-background text-muted"
                }`}
              >
                <Icon size={20} />
              </div>

              <span
                className={`flex-1 text-sm ${
                  index <= currentStep
                    ? "font-semibold"
                    : "text-muted"
                }`}
              >
                {step.label}
              </span>

              {index < currentStep && (
                <CheckCircle
                  size={17}
                  className="text-green-500"
                />
              )}

              {index === currentStep && (
                <span
                  className="rounded-full
                  bg-green-500/10 px-2 py-1
                  text-xs text-green-500"
                >
                  Current
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div
        className="mt-6 flex justify-between
        border-t border-border pt-4"
      >
        <span className="text-sm text-muted">
          Order total
        </span>

        <span className="font-bold">
          ₹{order.total.toFixed(2)}
        </span>
      </div>

      {error && (
        <p className="mt-3 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}