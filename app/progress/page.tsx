import type { Metadata } from "next";
import ProgressDashboard from "@/components/ProgressDashboard";

export const metadata: Metadata = {
  title: "My Progress",
  description: "See how many problems you have solved, split by difficulty and topic.",
};

export default function ProgressPage() {
  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Progress
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Your progress
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Every problem you mark as solved shows up here, grouped by difficulty and topic.
          </p>
        </div>
      </section>

      <ProgressDashboard />
    </>
  );
}
