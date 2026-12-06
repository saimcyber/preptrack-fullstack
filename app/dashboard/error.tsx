"use client";

import Button from "@/components/Button";

// Shows when the dashboard cannot load. It does not show the error text.
export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="flex min-h-[50vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-slate-900">The dashboard cannot load</h1>
        <p className="mt-3 text-slate-600">An error occurred on our side. Try again.</p>
        <div className="mt-6 flex justify-center">
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </section>
  );
}
