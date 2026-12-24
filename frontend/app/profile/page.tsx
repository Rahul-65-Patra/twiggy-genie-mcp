
"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  UserRound,
  ShieldCheck,
  Save,
  Loader2,
  LogOut,
} from "lucide-react";

import { toast } from "sonner";

import DashboardShell from
  "@/components/layout/DashboardShell";

import { useAuth } from "@/context/AuthContext";

import { useCart } from "@/context/CartContext";

import { api, errorMessage } from "@/lib/api";

import { ENDPOINTS } from "@/lib/commerce";

import {
  CITIES,
  ALLERGENS,
  type Diet,
} from "@/lib/types";

const COORDINATES: Record<
  string,
  { lat: number; lng: number }
> = {
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Delhi: { lat: 28.6139, lng: 77.209 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Pune: { lat: 18.5204, lng: 73.8567 },
};

export default function ProfilePage() {

  const {
    user,
    token,
    refreshProfile,
    logout,
  } = useAuth();

  const { refresh } = useCart();

  const router = useRouter();

  const [name, setName] = useState("");

  const [city, setCity] = useState("Bengaluru");

  const [diet, setDiet] = useState<Diet>("veg");

  const [budget, setBudget] = useState(500);

  const [address, setAddress] = useState("");

  const [allergens, setAllergens] =
    useState<string[]>([]);

  const [busy, setBusy] = useState(false);

  useEffect(() => {

    if (!user) return;

    setName(user.name);
    setCity(user.city);
    setDiet(user.diet);
    setBudget(user.budget);
    setAddress(user.address);
    setAllergens(user.allergens);

  }, [user]);

  function toggleAllergen(value: string) {

    setAllergens(previous =>
      previous.includes(value)
        ? previous.filter(item => item !== value)
        : [...previous, value]
    );
  }

  async function save(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!token || busy) return;

    setBusy(true);

    try {

      const coordinates =
        city === user?.city &&
        typeof user.lat === "number" &&
        typeof user.lng === "number"
          ? { lat: user.lat, lng: user.lng }
          : COORDINATES[city];

      await api(
        ENDPOINTS.profile,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            city,
            diet,
            budget,
            address: address.trim(),
            allergens,
            ...coordinates,
          }),
        },
        token
      );

      await refreshProfile();
      await refresh();

      toast.success("Profile updated successfully");

    } catch (error) {

      toast.error(errorMessage(error));

    } finally {

      setBusy(false);
    }
  }

  return (

    <DashboardShell>

      <div className="mx-auto max-w-4xl p-5 sm:p-8">

        <h1 className="text-4xl font-black">
          My profile
        </h1>

        <p className="mt-3 text-muted">
          Manage your personal food experience.
        </p>

        <div className="surface-card mt-8 flex items-center gap-5 p-6">

          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-500/10 text-primary">
            <UserRound size={38} />
          </div>

          <div>

            <h2 className="text-xl font-black">
              {user?.name}
            </h2>

            <p className="mt-2 break-all text-sm text-muted">
              {user?.email}
            </p>

          </div>

        </div>

        <form
          onSubmit={save}
          className="mt-6 space-y-6"
        >

          <section className="surface-card p-6">

            <h2 className="text-xl font-bold">
              Personal information
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">

              <label className="space-y-2 text-sm font-semibold">
                Full name

                <input
                  className="input-field"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-semibold">
                Email address

                <input
                  className="input-field opacity-60"
                  value={user?.email ?? ""}
                  disabled
                />
              </label>

              <label className="space-y-2 text-sm font-semibold">
                City

                <select
                  className="input-field"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                >
                  {CITIES.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-sm font-semibold">
                Meal budget (₹)

                <input
                  type="number"
                  min={1}
                  className="input-field"
                  value={budget}
                  onChange={e => setBudget(Number(e.target.value))}
                  required
                />
              </label>

              <label className="space-y-2 text-sm font-semibold sm:col-span-2">
                Delivery address

                <textarea
                  className="input-field"
                  rows={3}
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  required
                />
              </label>

            </div>

          </section>

          <section className="surface-card p-6">

            <h2 className="flex items-center gap-3 text-xl font-bold">
              <ShieldCheck className="text-green-600" />
              Dietary preferences
            </h2>

            <p className="mt-3 text-sm text-muted">
              Genie uses these preferences when discovering
              food and validating your cart.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">

              {[
                ["veg", "Vegetarian", "🥗"],
                ["jain", "Jain", "🌱"],
                ["eggetarian", "Eggetarian", "🥚"],
                ["nonveg", "Non-vegetarian", "🍗"],
              ].map(([value, label, icon]) => (

                <button
                  key={value}
                  type="button"
                  aria-pressed={diet === value}
                  onClick={() => setDiet(value as Diet)}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left ${
                    diet === value
                      ? "border-primary bg-orange-500/10"
                      : "border-border"
                  }`}
                >
                  <span className="text-2xl">{icon}</span>
                  <span className="text-sm font-semibold">
                    {label}
                  </span>
                </button>

              ))}

            </div>

            <h3 className="mt-8 font-bold">
              Declared food allergies
            </h3>

            <div className="mt-4 flex flex-wrap gap-2">

              {ALLERGENS.map(item => (

                <button
                  key={item}
                  type="button"
                  aria-pressed={allergens.includes(item)}
                  onClick={() => toggleAllergen(item)}
                  className={`rounded-full border px-4 py-2 text-sm capitalize ${
                    allergens.includes(item)
                      ? "border-red-400 bg-red-500/10 text-red-600"
                      : "border-border text-muted"
                  }`}
                >
                  {item.replace("_", " ")}
                </button>

              ))}

            </div>

          </section>

          <button
            disabled={busy}
            type="submit"
            className="btn-primary"
          >

            {busy
              ? <Loader2 size={18} className="animate-spin" />
              : <Save size={18} />}

            Save changes

          </button>

        </form>

        <button
          onClick={() => {
            logout();
            router.replace("/login");
          }}
          className="mt-8 flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600"
        >
          <LogOut size={18} />
          Sign out
        </button>

      </div>

    </DashboardShell>
  );
}
