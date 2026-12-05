"use client";

import { useState } from "react";
import { useProgress } from "./ProgressProvider";

interface MarkSolvedButtonProps {
  problemId: string;
}

export default function MarkSolvedButton({ problemId }: MarkSolvedButtonProps) {
  const { isSolved, toggleSolved } = useProgress();
  const [justMarked, setJustMarked] = useState(false);
  const solved = isSolved(problemId);

  function handleClick() {
    toggleSolved(problemId);
    // only show the message when the problem was just marked, not when undone
    setJustMarked(!solved);
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${
          solved
            ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            : "bg-brand-600 text-white shadow-sm hover:bg-brand-700"
        }`}
      >
        {solved ? "✓ Solved — click to undo" : "Mark as solved"}
      </button>
      {justMarked && solved && (
        <p className="mt-2 text-sm text-emerald-600">Nice! Added to your progress.</p>
      )}
    </div>
  );
}
