
import {
  Check,
  ClipboardCheck,
  Store,
  CookingPot,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";

import type { OrderStatus } from "@/lib/types";

const stages = [
  {
    status: "PLACED",
    label: "Order placed",
    icon: ClipboardCheck,
  },
  {
    status: "ACCEPTED",
    label: "Accepted",
    icon: Store,
  },
  {
    status: "PREPARING",
    label: "Preparing",
    icon: CookingPot,
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for delivery",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    icon: PackageCheck,
  },
];

export default function OrderTimeline({
  status,
}: {
  status: OrderStatus;
}) {

  if (status === "CANCELLED") {

    return (
      <div className="flex items-center gap-3 rounded-xl bg-red-500/10 p-4 text-sm font-semibold text-red-600">
        <XCircle size={22} />
        Order cancelled
      </div>
    );
  }

  const current = stages.findIndex(
    item => item.status === status
  );

  return (

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">

      {stages.map((stage, index) => {

        const complete = index < current;

        const active = index === current;

        return (

          <div
            key={stage.status}
            className="flex items-center gap-3 sm:flex-col sm:text-center"
          >

            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
              complete
                ? "bg-green-500 text-white"
                : active
                  ? "bg-primary text-white ring-4 ring-orange-500/20"
                  : "bg-slate-100 text-slate-400 dark:bg-slate-800"
            }`}>

              {complete
                ? <Check size={20} />
                : <stage.icon size={20} />}

            </div>

            <span className={`text-xs font-semibold ${
              active ? "text-primary" : "text-muted"
            }`}>
              {stage.label}
            </span>

          </div>
        );
      })}

    </div>
  );
}
