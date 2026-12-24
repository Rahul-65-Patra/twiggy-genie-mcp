"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {

  return (
    <main className="flex min-h-screen items-center justify-center p-5">

      <div className="surface-card max-w-md p-10 text-center">

        <AlertCircle
          size={48}
          className="mx-auto text-primary"
        />

        <h1 className="mt-5 text-3xl font-black">
          Something went wrong
        </h1>

        <p className="mt-4 text-sm leading-6 text-muted">
          We could not load this page.
          Please try again.
        </p>

        <button
          onClick={reset}
          className="btn-primary mt-6"
        >
          <RefreshCw size={18} />
          Try again
        </button>

      </div>

    </main>
  );
}