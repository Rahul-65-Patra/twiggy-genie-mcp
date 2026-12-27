git commit -m "docs: update README with developer credits and project attribution"
"use client";

import { useEffect, type ReactNode } from "react";

import { useRouter } from "next/navigation";

import { Loader2 } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({
  children,
}: {
  children: ReactNode;
}) {

  const { user, loading } = useAuth();

  const router = useRouter();

  useEffect(() => {

    if (!loading && !user) {
      router.replace("/login");
    }

  }, [loading, user, router]);

  if (loading || !user) {

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">

        <Loader2
          size={32}
          className="animate-spin text-primary"
        />

        <p className="text-sm text-muted">
          Loading your experience...
        </p>

      </div>
    );
  }

  return <>{children}</>;
}
