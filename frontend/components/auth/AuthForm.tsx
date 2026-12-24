
"use client";

import Link from "next/link";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";

import { errorMessage } from "@/lib/api";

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

export default function AuthForm({
  mode,
}: {
  mode: "login" | "signup";
}) {

  const isSignup = mode === "signup";

  const { login, signup } = useAuth();

  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [city, setCity] = useState("Bengaluru");

  const [diet, setDiet] = useState<Diet>("veg");

  const [address, setAddress] = useState("");

  const [budget, setBudget] = useState(500);

  const [allergens, setAllergens] =
    useState<string[]>([]);

  const [showPassword, setShowPassword] =
    useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  function toggleAllergen(value: string) {

    setAllergens(previous =>
      previous.includes(value)
        ? previous.filter(item => item !== value)
        : [...previous, value]
    );
  }

  async function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError("");

    try {

      if (isSignup) {

        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          city,
          diet,
          address: address.trim(),
          budget,
          allergens,
          ...COORDINATES[city],
        });

      } else {

        await login(email.trim(), password);
      }

      toast.success(
        isSignup
          ? "Welcome to Twiggy Genie!"
          : "Welcome back!"
      );

      router.replace("/chat");

    } catch (error) {

      setError(errorMessage(error));

    } finally {

      setBusy(false);
    }
  }

  return (

    <main className="grid min-h-screen lg:grid-cols-2">

      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#182c23] p-14 text-white lg:flex">

        <Link
          href="/"
          className="flex items-center gap-3 text-2xl font-black"
        >
          <Sparkles className="text-orange-400" />
          twiggygenie.
        </Link>

        <div>

          <div className="mb-8 text-8xl">
            🍲
          </div>

          <h1 className="max-w-lg text-6xl font-black leading-tight tracking-tight">

            {isSignup
              ? "Meet your personal food Genie."
              : "Good to see you again."}

          </h1>

          <p className="mt-6 max-w-md text-lg leading-8 text-green-100/70">
            Discover meals through conversation.
            Your preferences, your budget, your choice.
          </p>

        </div>

        <div className="flex items-center gap-3 text-sm text-green-100/70">
          <ShieldCheck size={20} />
          Secure, preference-aware food ordering
        </div>

      </section>

      <section className="flex items-center justify-center px-5 py-12">

        <div className="w-full max-w-md animate-enter">

          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 font-black lg:hidden"
          >
            <Sparkles className="text-primary" />
            twiggygenie.
          </Link>

          <h2 className="text-4xl font-black tracking-tight">

            {isSignup
              ? "Create your account"
              : "Welcome back"}

          </h2>

          <p className="mt-3 text-muted">

            {isSignup
              ? "Let's personalise your food experience."
              : "Enter your details to continue."}

          </p>

          <form
            onSubmit={submit}
            className="mt-8 space-y-5"
          >

            {isSignup && (

              <label className="block space-y-2 text-sm font-semibold">
                Full name

                <input
                  className="input-field"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                  autoComplete="name"
                  required
                  minLength={2}
                />
              </label>

            )}

            <label className="block space-y-2 text-sm font-semibold">
              Email address

              <input
                type="email"
                className="input-field"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </label>

            <label className="block space-y-2 text-sm font-semibold">
              Password

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  className="input-field pr-12"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete={isSignup
                    ? "new-password"
                    : "current-password"}
                  placeholder="Enter your password"
                  minLength={isSignup ? 8 : undefined}
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword
                    ? "Hide password"
                    : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-muted"
                >
                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />}
                </button>

              </div>
            </label>

            {isSignup && (

              <>

                <div className="grid grid-cols-2 gap-3">

                  <label className="space-y-2 text-sm font-semibold">
                    City

                    <select
                      className="input-field"
                      value={city}
                      onChange={e => setCity(e.target.value)}
                    >
                      {CITIES.map(city => (
                        <option key={city}>{city}</option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-2 text-sm font-semibold">
                    Dietary preference

                    <select
                      className="input-field"
                      value={diet}
                      onChange={e => setDiet(e.target.value as Diet)}
                    >
                      <option value="veg">Vegetarian</option>
                      <option value="jain">Jain</option>
                      <option value="eggetarian">Eggetarian</option>
                      <option value="nonveg">Non-vegetarian</option>
                    </select>
                  </label>

                </div>

                <label className="block space-y-2 text-sm font-semibold">
                  Delivery address

                  <textarea
                    className="input-field"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Enter delivery address"
                    rows={2}
                    required
                  />

                  <span className="text-xs font-normal text-muted">
                    Delivery estimates use approximate city-centre coordinates.
                  </span>
                </label>

                <label className="block space-y-2 text-sm font-semibold">
                  Default meal budget (₹)

                  <input
                    type="number"
                    className="input-field"
                    min={1}
                    value={budget}
                    onChange={e => setBudget(Number(e.target.value))}
                    required
                  />
                </label>

                <fieldset>

                  <legend className="mb-3 text-sm font-semibold">
                    Food allergies
                  </legend>

                  <div className="flex flex-wrap gap-2">

                    {ALLERGENS.map(item => (

                      <button
                        key={item}
                        type="button"
                        aria-pressed={allergens.includes(item)}
                        onClick={() => toggleAllergen(item)}
                        className={`rounded-full border px-3 py-2 text-xs capitalize ${
                          allergens.includes(item)
                            ? "border-orange-500 bg-orange-500/10 text-primary"
                            : "border-border text-muted"
                        }`}
                      >
                        {item.replace("_", " ")}
                      </button>

                    ))}

                  </div>

                </fieldset>

              </>

            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-primary w-full"
            >

              {busy && (
                <Loader2 className="animate-spin" size={18} />
              )}

              {isSignup ? "Create account" : "Sign in"}

              {!busy && <ArrowRight size={18} />}

            </button>

          </form>

          <p className="mt-6 text-center text-sm text-muted">

            {isSignup
              ? "Already have an account?"
              : "New to Twiggy Genie?"}

            {" "}

            <Link
              href={isSignup ? "/login" : "/signup"}
              className="font-semibold text-primary"
            >
              {isSignup ? "Log in" : "Create an account"}
            </Link>

          </p>

        </div>

      </section>

    </main>
  );
}
