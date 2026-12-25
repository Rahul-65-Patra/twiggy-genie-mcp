"use client";

import { History, ArrowRight } from "lucide-react";

interface PreviousOrder {
  orderId: string;
  status: string;
  total: number;
  items: {
    name: string;
    quantity: number;
  }[];
}

interface PreviousOrdersProps {
  orders: PreviousOrder[];
  onSelect: (prompt: string) => void;
}

export default function PreviousOrders({
  orders,
  onSelect,
}: PreviousOrdersProps) {
  const recentOrders = orders
    .filter((order) => order.status === "DELIVERED")
    .slice(0, 3);

  if (!recentOrders.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <History size={19} className="text-primary" />

        <h2 className="font-semibold">
          Order again
        </h2>
      </div>

      {recentOrders.map((order) => (
        <button
          type="button"
          key={order.orderId}
          onClick={() =>
            onSelect(
              `Help me reorder these items:
               ${order.items
                 .map(
                   (item) =>
                     `${item.quantity} x ${item.name}`
                 )
                 .join(", ")}.
               Check current availability, prices,
               dietary restrictions and allergies.
               Show a preview before ordering.`
            )
          }
          className="flex w-full items-center gap-3
            rounded-2xl border border-border
            bg-surface p-4 text-left
            hover:border-primary/50"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {order.items
                .map((item) => item.name)
                .join(", ")}
            </p>

            <p className="mt-1 text-xs text-muted">
              Previous total: ₹{order.total}
            </p>
          </div>

          <ArrowRight
            size={18}
            className="text-primary"
          />  
        </button>
      ))}
    </div>
  );
}