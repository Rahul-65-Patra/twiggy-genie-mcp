
"use client";

import {
  useEffect,
  useState,
  useMemo,
} from "react";

import {
  Search,
  MapPin,
  Loader2,
} from "lucide-react";

import DashboardShell from
  "@/components/layout/DashboardShell";

import RestaurantCard from
  "@/components/commerce/RestaurantCard";

import { useAuth } from "@/context/AuthContext";

import { getRestaurants } from "@/lib/commerce";

import { errorMessage } from "@/lib/api";

import type { Restaurant } from "@/lib/types";

export default function ExplorePage() {

  const { token, user } = useAuth();

  const [restaurants, setRestaurants] =
    useState<Restaurant[]>([]);

  const [search, setSearch] = useState("");

  const [cuisine, setCuisine] = useState("All");

  const [openOnly, setOpenOnly] = useState(true);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {

    if (!token || !user?.city) return;

    let active = true;

    setLoading(true);
    setError("");

    getRestaurants(token, user.city)
      .then(result => {
        if (active) setRestaurants(result);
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

  }, [token, user?.city]);

  const cuisines = useMemo(
    () => [
      "All",
      ...new Set(
        restaurants.map(item => item.cuisine)
      ),
    ],
    [restaurants]
  );

  const filtered = restaurants.filter(item => {

    const matchesSearch =
      `${item.name} ${item.cuisine}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (cuisine === "All" || item.cuisine === cuisine) &&
      (!openOnly || item.is_open)
    );
  });

  return (

    <DashboardShell>

      <div className="p-5 sm:p-8">

        <div className="rounded-[28px] bg-[#182c23] p-8 text-white sm:p-10">

          <p className="flex items-center gap-2 text-sm text-orange-300">
            <MapPin size={17} />
            {user?.city}
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight">
            Discover your next favourite.
          </h1>

          <p className="mt-3 text-green-100/70">
            Explore restaurants and discover delicious meals.
          </p>

        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">

          <div className="relative flex-1">

            <Search
              size={20}
              className="absolute left-4 top-3.5 text-muted"
            />

            <input
              className="input-field pl-12"
              placeholder="Search restaurants or cuisines..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <label className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm">

            <input
              type="checkbox"
              checked={openOnly}
              onChange={e => setOpenOnly(e.target.checked)}
              className="accent-orange-600"
            />

            Open restaurants only

          </label>

        </div>

        <div className="mt-5 flex flex-wrap gap-2">

          {cuisines.map(item => (

            <button
              key={item}
              onClick={() => setCuisine(item)}
              className={`rounded-full border px-4 py-2 text-sm ${
                cuisine === item
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-muted"
              }`}
            >
              {item}
            </button>

          ))}

        </div>

        <div className="mt-8 flex items-center justify-between">

          <h2 className="text-xl font-black">
            Restaurants
          </h2>

          <p className="text-sm text-muted">
            {filtered.length} results
          </p>

        </div>

        {loading ? (

          <div className="flex justify-center py-20">
            <Loader2
              size={32}
              className="animate-spin text-primary"
            />
          </div>

        ) : error ? (

          <p className="mt-5 rounded-xl bg-red-500/10 p-4 text-red-600">
            {error}
          </p>

        ) : (

          <div className="mt-6 grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">

            {filtered.map(restaurant => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
              />
            ))}

            {filtered.length === 0 && (
              <p className="py-12 text-muted">
                No matching restaurants found.
              </p>
            )}

          </div>

        )}

      </div>

    </DashboardShell>
  );
}
