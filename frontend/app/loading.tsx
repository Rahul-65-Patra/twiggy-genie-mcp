export default function Loading() {

  return (
    <div className="container-main animate-pulse py-10">

      <div className="h-12 w-56 rounded-xl bg-slate-200 dark:bg-slate-800" />

      <div className="mt-6 h-40 rounded-3xl bg-slate-200 dark:bg-slate-800" />

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

        {Array.from({ length: 6 }).map((_, index) => (

          <div
            key={index}
            className="surface-card p-5"
          >
            <div className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />

            <div className="mt-5 h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />

            <div className="mt-3 h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />

          </div>

        ))}

      </div>

    </div>
  );
}