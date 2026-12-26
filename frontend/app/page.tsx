
"use client";

import Link from "next/link";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  Wallet,
  Leaf,
  MessageSquare,
  ShoppingBag,
  Truck,
  MapPin,
  Bot,
  CheckCircle2,
} from "lucide-react";

import Navbar from "@/components/layout/Navbar";

import { useAuth } from "@/context/AuthContext";

const features = [
  {
    icon: Sparkles,
    title: "Just ask Genie",
    description:
      "Describe what you crave in everyday language. Genie discovers matching food options.",
  },
  {
    icon: ShieldCheck,
    title: "Your preferences matter",
    description:
      "Dietary preferences and declared allergens are checked by backend rules.",
  },
  {
    icon: Wallet,
    title: "Stay within budget",
    description:
      "Review prices, delivery fees and your final total before placing an order.",
  },
];

const steps = [
  {
    icon: MessageSquare,
    title: "Tell us your craving",
    text: "Chat naturally with Genie.",
  },
  {
    icon: ShoppingBag,
    title: "Review your meal",
    text: "Choose food and check your cart.",
  },
  {
    icon: Truck,
    title: "Confirm and track",
    text: "Approve your simulated order.",
  },
];

export default function HomePage() {

  const [prompt, setPrompt] = useState("");

  const { user } = useAuth();

  const router = useRouter();

  function startChat() {

    if (prompt.trim()) {
      sessionStorage.setItem(
        "twiggy_pending_prompt",
        prompt.trim()
      );
    }

    router.push(user ? "/chat" : "/login");
  }

  return (
    <div className="min-h-screen">

      <Navbar />

      <main>

        <section className="hero-gradient overflow-hidden">

          <div className="container-main grid min-h-[650px] items-center gap-12 py-20 lg:grid-cols-2">

            <div className="animate-enter">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-700">
                <Sparkles size={15} />
                Your AI food companion
              </div>

              <h1 className="text-6xl font-black leading-[1.05] tracking-[-0.06em] sm:text-7xl lg:text-8xl">

                Good food.

                <span className="block text-primary">
                  Just ask.
                </span>

              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-muted">
                Discover delicious meals that match your
                taste, diet and budget. Your next favourite
                meal is just a conversation away.
              </p>

              <form
                onSubmit={event => {
                  event.preventDefault();
                  startChat();
                }}
                className="mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-border bg-surface p-2 shadow-lg"
              >

                <Sparkles className="ml-2 shrink-0 text-primary" />

                <input
                  value={prompt}
                  onChange={event => setPrompt(event.target.value)}
                  placeholder="Find me lunch under ₹400..."
                  maxLength={6000}
                  className="min-w-0 flex-1 bg-transparent px-2 py-3 outline-none"
                />

                <button
                  type="submit"
                  aria-label="Start Genie chat"
                  className="btn-primary !px-4"
                >
                  <ArrowRight size={20} />
                </button>

              </form>

              <div className="mt-5 flex flex-wrap gap-2">

                {[
                  "Vegetarian lunch",
                  "Dinner under ₹500",
                  "Something spicy",
                ].map(text => (

                  <button
                    key={text}
                    onClick={() => setPrompt(text)}
                    className="rounded-full border border-border bg-surface px-3 py-2 text-xs text-muted hover:border-primary hover:text-primary"
                  >
                    {text}
                  </button>

                ))}

              </div>

              <div className="mt-8 flex flex-wrap gap-5 text-sm text-muted">

                <span className="flex items-center gap-2">
                  <ShieldCheck size={18} className="text-green-600" />
                  Human-approved checkout
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={18} className="text-primary" />
                  6 Indian cities
                </span>

              </div>

            </div>

            <div className="relative mx-auto w-full max-w-lg py-10">

              <div className="absolute inset-10 rounded-full bg-orange-200/50 blur-3xl" />

              <div className="relative rounded-[40px] border border-border bg-surface p-5 shadow-2xl sm:p-8">

                <div className="flex items-center gap-3 border-b border-border pb-5">

                  <div className="rounded-2xl bg-[#182c23] p-3 text-white">
                    <Bot size={28} />
                  </div>

                  <div>
                    <h2 className="font-bold">Genie AI</h2>
                    <p className="text-xs text-muted">
                      Your intelligent food assistant
                    </p>
                  </div>

                  <span className="ml-auto rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Demo
                  </span>

                </div>

                <div className="my-6 ml-8 rounded-2xl rounded-tr-sm bg-[#182c23] p-4 text-sm text-white">
                  I want a delicious vegetarian lunch
                  within ₹400.
                </div>

                <div className="space-y-3">

                  {[
                    "Searching restaurants",
                    "Checking dietary preferences",
                    "Finding budget-friendly meals",
                  ].map(text => (

                    <div
                      key={text}
                      className="flex items-center gap-2 rounded-xl bg-green-500/10 p-3 text-xs text-green-700 dark:text-green-400"
                    >
                      <CheckCircle2 size={16} />
                      {text}
                    </div>

                  ))}

                </div>

                <div className="mt-5 rounded-2xl border border-border p-4">

                  <div className="flex items-center gap-3">

                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-4xl">
                      🍛
                    </div>

                    <div>
                      <h3 className="font-bold">
                        Find your perfect meal
                      </h3>

                      <p className="mt-1 text-xs text-muted">
                        Personalised food discovery
                      </p>

                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                        <Leaf size={13} />
                        Diet-aware suggestions
                      </span>
                    </div>

                  </div>

                </div>

                <Link
                  href="/chat"
                  className="btn-primary mt-5 w-full"
                >
                  Try Genie yourself
                  <ArrowUpRight size={17} />
                </Link>

              </div>

              <div className="animate-float absolute -left-3 top-5 rounded-2xl border border-border bg-surface p-3 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Leaf size={18} className="text-green-600" />
                  Diet-aware
                </div>
              </div>

              <div className="animate-float absolute -bottom-1 right-0 rounded-2xl border border-border bg-surface p-3 shadow-lg">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Wallet size={18} className="text-primary" />
                  Budget friendly
                </div>
              </div>

            </div>

          </div>

        </section>

        <section className="bg-[#182c23] py-10 text-white">

          <div className="container-main grid grid-cols-2 gap-8 text-center md:grid-cols-4">

            {[
              ["120", "Restaurants"],
              ["3,000", "Delicious dishes"],
              ["6", "Indian cities"],
              ["AI", "Smart food discovery"],
            ].map(([value, label]) => (

              <div key={label}>
                <p className="text-4xl font-black">
                  {value}
                </p>

                <p className="mt-2 text-sm text-green-100/70">
                  {label}
                </p>
              </div>

            ))}

          </div>

        </section>

        <section className="container-main py-24">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-sm font-bold uppercase tracking-widest text-primary">
              Designed around you
            </p>

            <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
              Food discovery, made smarter.
            </h2>

            <p className="mt-4 text-muted">
              Less scrolling. More meaningful choices.
            </p>

          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">

            {features.map(feature => (

              <article
                key={feature.title}
                className="surface-card p-8 transition hover:-translate-y-1 hover:shadow-xl"
              >

                <div className="inline-flex rounded-2xl bg-orange-500/10 p-4 text-primary">
                  <feature.icon size={28} />
                </div>

                <h3 className="mt-6 text-xl font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 leading-7 text-muted">
                  {feature.description}
                </p>

              </article>

            ))}

          </div>

        </section>

        <section
          id="how-it-works"
          className="border-y border-border bg-surface py-24"
        >

          <div className="container-main">

            <h2 className="text-center text-4xl font-black">
              Three simple steps.
            </h2>

            <div className="mt-12 grid gap-10 md:grid-cols-3">

              {steps.map((step, index) => (

                <div key={step.title} className="text-center">

                  <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-500/10 text-primary">

                    <step.icon size={32} />

                    <span className="absolute -right-2 -top-2 rounded-full bg-primary px-3 py-1 text-sm text-white">
                      {index + 1}
                    </span>

                  </div>

                  <h3 className="mt-5 text-xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-muted">
                    {step.text}
                  </p>

                </div>

              ))}

            </div>

          </div>

        </section>

        <section className="container-main py-20">

          <div className="rounded-[32px] bg-[#182c23] px-8 py-16 text-center text-white">

            <Sparkles
              size={36}
              className="mx-auto text-orange-400"
            />

            <h2 className="mt-5 text-4xl font-black">
              Hungry? Genie is ready.
            </h2>

            <p className="mt-4 text-green-100/70">
              Start your personalised food discovery experience.
            </p>

            <Link
              href={user ? "/chat" : "/signup"}
              className="btn-primary mt-8"
            >
              Start exploring
              <ArrowRight size={18} />
            </Link>

          </div>

        </section>

      </main>

      <footer className="border-t border-border bg-surface py-10">

        <div className="container-main flex flex-col justify-between gap-5 sm:flex-row">

          <div>
            <p className="text-xl font-black">
              twiggy<span className="text-primary">genie.</span>
            </p>

            <p className="mt-2 text-sm text-muted">
              An intelligent food ordering assistant.
            </p>
          </div>

         <div className="space-y-2 text-sm text-muted sm:text-right">
  <p>
    Designed &amp; Developed by{" "}
    <span className="font-semibold text-primary">
      Rahul Patra
    </span>
  </p>

  <p className="text-xs">
    © 2026 Twiggy Genie. All rights reserved.
  </p>
</div>

        </div>

      </footer>

    </div>
  );
}
