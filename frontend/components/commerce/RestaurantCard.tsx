
import Link from "next/link";

import {
  Star,
  MapPin,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import type { Restaurant } from "@/lib/types";

function cuisineIcon(cuisine: string) {

  const value = cuisine.toLowerCase();

  if (value.includes("chinese")) return "🍜";
  if (value.includes("south")) return "🥞";
  if (value.includes("pizza")) return "🍕";
  if (value.includes("biryani")) return "🍛";
  if (value.includes("dessert")) return "🍰";
  if (value.includes("burger")) return "🍔";

  return "🍲";
}

export default function RestaurantCard({
  restaurant,
}: {
  restaurant: Restaurant;
}) {

  return (

    <Link
      href={`/restaurants/${encodeURIComponent(restaurant.id)}`}
      className="surface-card group block overflow-hidden hover:-translate-y-1 hover:shadow-xl"
    >

      <div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-orange-100 to-amber-200 dark:from-orange-950 dark:to-amber-950">

        <span className="text-7xl transition-transform group-hover:scale-110">
          {cuisineIcon(restaurant.cuisine)}
        </span>

        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold ${
          restaurant.is_open
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}>
          {restaurant.is_open ? "Open" : "Closed"}
        </span>

        <span className="absolute right-4 top-4 flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-xs font-bold text-slate-900">
          <Star size={13} fill="#f59e0b" className="text-amber-500" />
          {restaurant.rating}
        </span>

      </div>

      <div className="p-5">

        <div className="flex items-start justify-between gap-2">

          <h3 className="text-lg font-black">
            {restaurant.name}
          </h3>

          <ArrowUpRight
            size={19}
            className="shrink-0 text-primary"
          />

        </div>

        <p className="mt-2 text-sm text-muted">
          {restaurant.cuisine}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted">

          <span className="flex items-center gap-1">
            <MapPin size={14} />
            {restaurant.city}
          </span>

          <span className="font-bold text-primary">
            {"₹".repeat(
              Math.max(1, Math.min(4, restaurant.price_band))
            )}
          </span>

        </div>

        {restaurant.open_hours && (
          <p className="mt-3 flex items-center gap-1 text-xs text-muted">
            <Clock size={13} />
            {restaurant.open_hours}
          </p>
        )}

      </div>

    </Link>
  );
}
