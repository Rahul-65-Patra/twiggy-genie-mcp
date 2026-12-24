
"use client";

import Link from "next/link";

import { useParams } from "next/navigation";

import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Plus,
  Star,
  Clock,
  Leaf,
  Loader2,
} from "lucide-react";

import DashboardShell from
  "@/components/layout/DashboardShell";

import CartPanel from
  "@/components/commerce/CartPanel";

import { useAuth } from "@/context/AuthContext";

import { useCart } from "@/context/CartContext";

import { getMenu } from "@/lib/commerce";

import { money, errorMessage } from "@/lib/api";

import type { Dish, User } from "@/lib/types";

function compatible(dish: Dish, user: User) {

  if (
    user.diet === "veg" &&
    dish.veg_type !== "veg"
  ) return false;

  if (
    user.diet === "jain" &&
    (
      dish.veg_type !== "veg" ||
      !dish.jain_friendly
    )
  ) return false;

  if (
    user.diet === "eggetarian" &&
    dish.veg_type === "nonveg"
  ) return false;

  if (!Array.isArray(dish.allergens)) {
    return false;
  }

  return !dish.allergens.some(
    allergen => user.allergens.includes(allergen)
  );
}

export default function RestaurantMenuPage() {

  const params = useParams<{ id: string }>();

  const { token, user } = useAuth();

  const { add, busy } = useCart();

  const [dishes, setDishes] = useState<Dish[]>([]);

  const [search, setSearch] = useState("");

  const [compatibleOnly, setCompatibleOnly] =
    useState(true);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {

    if (!token || !params.id) return;

    let active = true;

    setLoading(true);
    setError("");

    getMenu(token, params.id)
      .then(result => {
        if (active) setDishes(result);
      })
      .catch(error => {
        if (active) setError(errorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };

  }, [token, params.id]);

  const filtered = dishes.filter(dish =>
    dish.name.toLowerCase().includes(search.toLowerCase()) &&
    (
      !compatibleOnly ||
      Boolean(user && compatible(dish, user))
    )
  );

  return (

    <DashboardShell rightPanel={<CartPanel />}>

      <div className="p-5 sm:p-8">

        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted"
        >
          <ArrowLeft size={17} />
          Back to restaurants
        </Link>

        <div className="mt-6 rounded-[28px] bg-[#182c23] p-8 text-white">

          <p className="text-sm text-orange-300">
            Restaurant {params.id}
          </p>

          <h1 className="mt-3 text-4xl font-black">
            Explore the menu
          </h1>

          <p className="mt-3 text-green-100/70">
            Choose dishes that match your preferences.
          </p>

        </div>

        <div className="mt-6 space-y-4">

          <input
            className="input-field"
            placeholder="Search menu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <label className="flex items-center gap-2 text-sm">

            <input
              type="checkbox"
              className="accent-orange-600"
              checked={compatibleOnly}
              onChange={e => setCompatibleOnly(e.target.checked)}
            />

            Match my diet and declared allergens

          </label>

        </div>

        {loading ? (

          <Loader2
            size={32}
            className="mx-auto mt-16 animate-spin text-primary"
          />

        ) : error ? (

          <p className="mt-5 text-red-600">
            {error}
          </p>

        ) : (

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            {filtered.map(dish => {

              const allowed =
                Boolean(user && compatible(dish, user));

              return (

                <article
                  key={dish.id}
                  className="surface-card p-5"
                >

                  <div className="flex h-28 items-center justify-center rounded-2xl bg-orange-500/10 text-5xl">
                    {dish.veg_type === "veg" ? "🥗" : "🍲"}
                  </div>

                  <div className="mt-4 flex items-center justify-between">

                    <span className={`flex items-center gap-1 text-xs font-semibold ${
                      dish.veg_type === "veg"
                        ? "text-green-600"
                        : "text-orange-600"
                    }`}>
                      <Leaf size={13} />
                      {dish.veg_type}
                    </span>

                    <span className="flex items-center gap-1 text-xs">
                      <Star size={14} className="text-amber-500" />
                      {dish.rating}
                    </span>

                  </div>

                  <h2 className="mt-3 text-lg font-black">
                    {dish.name}
                  </h2>

                  <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                    <Clock size={14} />
                    {dish.prep_minutes} min preparation
                  </p>

                  <p className="mt-3 text-xs leading-5 text-muted">
                    Declared allergens:{" "}
                    {Array.isArray(dish.allergens)
                      ? dish.allergens.join(", ") || "None listed"
                      : "Unknown"}
                  </p>

                  {!allowed && (

                    <p className="mt-3 text-xs font-semibold text-red-600">
                      Does not match your preferences
                    </p>

                  )}

                  <div className="mt-5 flex items-center justify-between gap-2">

                    <span className="text-xl font-black">
                      {money(dish.price)}
                    </span>

                    <button
                      disabled={!allowed || busy}
                      onClick={() => void add(dish.id)}
                      className="btn-primary !px-3 !py-2 text-sm"
                    >
                      <Plus size={16} />
                      Add
                    </button>

                  </div>

                </article>
              );
            })}

            {filtered.length === 0 && (
              <p className="py-8 text-muted">
                No matching dishes found.
              </p>
            )}

          </div>

        )}

        <p className="mt-8 text-xs leading-6 text-muted">
          Ingredient information is based on the dataset.
          Absence of a listed allergen does not guarantee
          absence of cross-contamination.
        </p>

        <Link
          href="/chat"
          className="btn-primary mt-5 xl:hidden"
        >
          View cart
        </Link>

      </div>

    </DashboardShell>
  );
}
