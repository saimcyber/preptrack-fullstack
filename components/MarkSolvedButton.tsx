"use client";

import { useFormStatus } from "react-dom";
import { toggleSolved } from "@/lib/actions/progress";

interface MarkSolvedButtonProps {
  problemId: string;
  slug: string;
  solved: boolean;
}

// inner component so useFormStatus can read the state of the parent form
function SubmitButton({ solved }: { solved: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${
        solved
          ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          : "bg-brand-600 text-white shadow-sm hover:bg-brand-700"
      }`}
    >
      {pending ? "Saving..." : solved ? "✓ Solved — click to undo" : "Mark as solved"}
    </button>
  );
}

export default function MarkSolvedButton({ problemId, slug, solved }: MarkSolvedButtonProps) {
  return (
    <form action={toggleSolved.bind(null, problemId, slug)}>
      <SubmitButton solved={solved} />
    </form>
  );
}
