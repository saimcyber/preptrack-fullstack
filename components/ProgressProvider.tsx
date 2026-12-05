"use client";

import { createContext, useContext, useState } from "react";

interface ProgressContextValue {
  solvedIds: string[];
  isSolved: (id: string) => boolean;
  toggleSolved: (id: string) => void;
  resetProgress: () => void;
}

interface ProgressProviderProps {
  children: React.ReactNode;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export default function ProgressProvider({ children }: ProgressProviderProps) {
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  function isSolved(id: string) {
    return solvedIds.includes(id);
  }

  // add the id if it is not there, remove it if it is
  function toggleSolved(id: string) {
    setSolvedIds((prev) =>
      prev.includes(id) ? prev.filter((solvedId) => solvedId !== id) : [...prev, id]
    );
  }

  function resetProgress() {
    setSolvedIds([]);
  }

  return (
    <ProgressContext.Provider value={{ solvedIds, isSolved, toggleSolved, resetProgress }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used inside a ProgressProvider");
  }
  return context;
}
