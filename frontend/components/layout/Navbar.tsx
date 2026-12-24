
"use client";

import Link from "next/link";

import { useState } from "react";

import { useTheme } from "next-themes";

import {
  Sparkles,
  Menu,
  X,
  Sun,
  Moon,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {

  const { user } = useAuth();
  const { count } = useCart();

  const { resolvedTheme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);

  const links = [
    { href: "/explore", label: "Explore food" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/chat", label: "Genie AI" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/90 backdrop-blur-xl">

      <div className="container-main flex h-18 items-center justify-between gap-4">

        <Link
          href="/"
          className="flex items-center gap-2"
        >
          <span className="rounded-xl bg-primary p-2.5 text-white">
            <Sparkles size={21} />
          </span>

          <span className="text-xl font-black tracking-tight">
            twiggy<span className="text-primary">genie.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">

          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted hover:text-primary"
            >
              {link.label}
            </Link>
          ))}

        </nav>

        <div className="flex items-center gap-3">

          <button
            aria-label="Toggle color theme"
            className="rounded-xl border border-border p-2.5"
            onClick={() => setTheme(
              resolvedTheme === "dark"
                ? "light"
                : "dark"
            )}
          >
            <Sun size={18} className="hidden dark:block" />
            <Moon size={18} className="dark:hidden" />
          </button>

          {user ? (

            <>
              <Link
                href="/chat"
                className="relative rounded-xl border border-border p-2.5"
                aria-label={`Cart with ${count} items`}
              >
                <ShoppingBag size={20} />

                {count > 0 && (
                  <span className="absolute -right-2 -top-2 rounded-full bg-primary px-1.5 text-xs text-white">
                    {count}
                  </span>
                )}
              </Link>

              <Link
                href="/profile"
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700 sm:flex"
              >
                {user.name.charAt(0).toUpperCase()}
              </Link>
            </>

          ) : (

            <div className="hidden items-center gap-4 sm:flex">

              <Link
                href="/login"
                className="text-sm font-semibold"
              >
                Log in
              </Link>

              <Link
                href="/signup"
                className="btn-primary text-sm"
              >
                Get started
                <ArrowUpRight size={16} />
              </Link>

            </div>

          )}

          <button
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="p-2 lg:hidden"
          >
            {open ? <X /> : <Menu />}
          </button>

        </div>

      </div>

      {open && (
        <nav className="space-y-2 border-t border-border p-5 lg:hidden">

          {links.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl p-3 hover:bg-orange-500/10"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href={user ? "/profile" : "/login"}
            onClick={() => setOpen(false)}
            className="btn-primary w-full"
          >
            {user ? "My profile" : "Log in"}
          </Link>

          {!user && (
            <Link
              href="/signup"
              onClick={() => setOpen(false)}
              className="btn-secondary w-full"
            >
              Create account
            </Link>
          )}

        </nav>
      )}

    </header>
  );
}
