"use client";

import { useState } from "react";
import Button from "./Button";

interface HintRevealProps {
  hints: string[];
}

export default function HintReveal({ hints }: HintRevealProps) {
  // how many hints are open right now
  const [shown, setShown] = useState(0);

  return (
    <div>
      {shown === 0 && <p className="text-sm text-slate-500">Try on your own first. Open a hint only when you are stuck.</p>}

      <ol className="space-y-3">
        {hints.slice(0, shown).map((hint, index) => (
          <li key={index} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-slate-700">
            <span className="font-semibold text-amber-700">Hint {index + 1}: </span>
            {hint}
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-wrap gap-3">
        {shown < hints.length && (
          <Button variant="secondary" onClick={() => setShown(shown + 1)}>
            Show hint {shown + 1} of {hints.length}
          </Button>
        )}
        {shown > 0 && (
          <Button variant="ghost" onClick={() => setShown(0)}>
            Hide hints
          </Button>
        )}
      </div>
    </div>
  );
}
