import Link from "next/link";

import { ArrowLeft, Utensils } from "lucide-react";

export default function NotFound() {

  return (
    <main className="flex min-h-screen items-center justify-center p-5">

      <div className="text-center">

        <Utensils
          size={60}
          className="mx-auto text-primary"
        />

        <p className="mt-6 text-8xl font-black text-primary">
          404
        </p>

        <h1 className="mt-4 text-3xl font-black">
          This dish is missing.
        </h1>

        <p className="mt-3 text-muted">
          The page you are looking for does not exist.
        </p>

        <Link
          href="/"
          className="btn-primary mt-8"
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>

      </div>

    </main>
  );
}