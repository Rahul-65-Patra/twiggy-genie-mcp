
"use client";

import Link from "next/link";

import { usePathname, useRouter } from "next/navigation";

import type { ReactNode } from "react";

import {
  Sparkles,
  Compass,
  Package,
  UserRound,
  LogOut,
  Leaf,
  Wallet,
  Plus,
  Users,
} from "lucide-react";

import Navbar from "./Navbar";

import ProtectedRoute from "./ProtectedRoute";

import { useAuth } from "@/context/AuthContext";

// ==========================================
// DASHBOARD NAVIGATION
// ==========================================

const navigation = [
  {
    href: "/chat",
    label: "Genie AI",
    icon: Sparkles,
  },
  {
    href: "/explore",
    label: "Explore",
    icon: Compass,
  },
  {
    href: "/orders",
    label: "My orders",
    icon: Package,
  },
  {
    href: "/group",
    label: "Group Orders",
    icon: Users,
  },
  {
    href: "/profile",
    label: "My profile",
    icon: UserRound,
  },
];

// ==========================================
// DASHBOARD SHELL
// ==========================================

export default function DashboardShell({
  children,
  rightPanel,
  onNewChat,
}: {
  children: ReactNode;
  rightPanel?: ReactNode;
  onNewChat?: () => void;
}) {

  const { user, logout } = useAuth();

  const pathname = usePathname();

  const router = useRouter();

  // ========================================
  // SIGN OUT
  // ========================================

  function signOut() {
    logout();
    router.replace("/login");
  }

  return (

    <ProtectedRoute>

      <div className="min-h-screen">

        <Navbar />

        <div className="mx-auto flex max-w-[1800px]">

          {/* =================================
              DESKTOP SIDEBAR
          ================================= */}

          <aside className="sticky top-18 hidden h-[calc(100dvh-72px)] w-60 shrink-0 flex-col border-r border-border bg-surface p-5 lg:flex">

            {/* NEW CHAT / OPEN GENIE */}

            {onNewChat ? (

              <button
                onClick={onNewChat}
                className="btn-primary w-full"
              >
                <Plus size={18} />
                New chat
              </button>

            ) : (

              <Link
                href="/chat"
                className="btn-primary w-full"
              >
                <Sparkles size={18} />
                Open Genie
              </Link>

            )}

            {/* WORKSPACE TITLE */}

            <p className="mb-3 mt-8 text-xs font-bold uppercase tracking-widest text-muted">
              Workspace
            </p>

            {/* DESKTOP NAVIGATION */}

            <nav className="space-y-2">

              {navigation.map(item => (

                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                    pathname === item.href
                      ? "bg-orange-500/10 text-primary"
                      : "text-muted hover:bg-orange-500/5"
                  }`}
                >
                  <item.icon size={19} />
                  {item.label}
                </Link>

              ))}

            </nav>

            {/* =================================
                USER PREFERENCES
            ================================= */}

            <div className="mt-8 rounded-2xl border border-border p-4">

              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Your preferences
              </p>

              <p className="mt-4 flex items-center gap-2 text-sm capitalize">
                <Leaf
                  size={16}
                  className="text-green-600"
                />
                {user?.diet}
              </p>

              <p className="mt-3 flex items-center gap-2 text-sm">
                <Wallet
                  size={16}
                  className="text-primary"
                />
                Budget ₹{user?.budget}
              </p>

              <p className="mt-3 text-xs text-muted">
                {user?.city}
              </p>

            </div>

            {/* =================================
                SIGN OUT BUTTON
            ================================= */}

            <button
              onClick={signOut}
              className="mt-auto flex items-center gap-3 rounded-xl p-3 text-sm text-muted hover:bg-red-500/10 hover:text-red-600"
            >
              <LogOut size={19} />
              Sign out
            </button>

          </aside>

          {/* =================================
              MAIN CONTENT
          ================================= */}

          <main className="min-w-0 flex-1 pb-20 lg:pb-0">
            {children}
          </main>

          {/* =================================
              OPTIONAL RIGHT PANEL
          ================================= */}

          {rightPanel && (

            <aside className="sticky top-18 hidden h-[calc(100dvh-72px)] w-[340px] shrink-0 overflow-y-auto border-l border-border bg-surface xl:block">
              {rightPanel}
            </aside>

          )}

        </div>

        {/* ===================================
            MOBILE BOTTOM NAVIGATION
        =================================== */}

        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface/95 p-2 backdrop-blur-lg lg:hidden">

          {navigation.map(item => (

            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] ${
                pathname === item.href
                  ? "text-primary"
                  : "text-muted"
              }`}
            >
              <item.icon size={21} />
              {item.label}
            </Link>

          ))}

        </nav>

      </div>

    </ProtectedRoute>
  );
}
