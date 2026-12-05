import type { Metadata } from "next";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <section className="bg-grid flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="font-mono text-7xl font-extrabold text-brand-600">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-3 font-mono text-sm text-slate-500">
          {"// this route returned undefined"}
        </p>
        <p className="mt-3 text-slate-600">
          The page or problem you are looking for does not exist. It may have been moved, or the
          link might be wrong.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/">Back to home</Button>
          <Button href="/problems" variant="secondary">
            Browse problems
          </Button>
        </div>
      </div>
    </section>
  );
}
