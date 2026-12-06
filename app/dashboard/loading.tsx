// Shows gray boxes while the dashboard loads.
export default function Loading() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-slate-200" />
      <div className="mt-4 h-5 w-1/2 animate-pulse rounded-xl bg-slate-100" />
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
        <div className="h-28 animate-pulse rounded-2xl bg-slate-100" />
      </div>
      <div className="mt-6 h-48 animate-pulse rounded-2xl bg-slate-100" />
    </section>
  );
}
