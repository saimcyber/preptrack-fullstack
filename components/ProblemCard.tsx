import Link from "next/link";
import { ProblemCardData } from "@/types";
import Badge from "./Badge";

interface ProblemCardProps {
  problem: ProblemCardData;
  showSummary?: boolean;
  solved?: boolean;
}

export default function ProblemCard({ problem, showSummary = true, solved = false }: ProblemCardProps) {
  return (
    <Link
      href={`/problems/${problem.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <Badge label={problem.difficulty} tone={problem.difficulty} />
        {solved && <span className="text-xs font-semibold text-emerald-600">✓ Solved</span>}
      </div>

      <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-700">
        {problem.title}
      </h3>

      {showSummary && <p className="mt-2 text-sm text-slate-500">{problem.summary}</p>}

      <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-400">
        <span className="font-mono">{problem.topic.name}</span>
        <span>~{problem.estimatedMinutes} min</span>
      </div>
    </Link>
  );
}
