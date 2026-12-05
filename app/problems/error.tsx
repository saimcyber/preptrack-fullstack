"use client";

import Button from "@/components/Button";

export default function ProblemsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="flex min-h-[50vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-slate-900">Could not load the problems</h1>
        <p className="mt-3 text-slate-600">There was a problem reading from the database. Please try again.</p>
        <div className="mt-6 flex justify-center">
          <Button onClick={reset}>Try again</Button>
        </div>
      </div>
    </section>
  );
}
