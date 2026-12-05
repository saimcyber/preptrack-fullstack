"use client";

import { useState } from "react";
import Button from "./Button";
import FilterSelect from "./FilterSelect";
import ProblemCard from "./ProblemCard";
import SearchBar from "./SearchBar";
import { useProgress } from "./ProgressProvider";
import { ProblemCardData } from "@/types";

interface ProblemExplorerProps {
  problems: ProblemCardData[];
  topics: { slug: string; name: string }[];
  initialTopic?: string;
}

const difficulties = ["Easy", "Medium", "Hard"];

const difficultyOptions = [
  { value: "all", label: "All difficulties" },
  ...difficulties.map((difficulty) => ({ value: difficulty, label: difficulty })),
];

const sortOptions = [
  { value: "default", label: "Default order" },
  { value: "easy-first", label: "Easiest first" },
  { value: "hard-first", label: "Hardest first" },
  { value: "time", label: "Shortest time first" },
  { value: "title", label: "Title (A-Z)" },
];

// used to sort by difficulty
const difficultyRank = { Easy: 1, Medium: 2, Hard: 3 };

export default function ProblemExplorer({ problems, topics, initialTopic = "all" }: ProblemExplorerProps) {
  const { isSolved } = useProgress();
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState("all");
  const [sort, setSort] = useState("default");

  const topicOptions = [
    { value: "all", label: "All topics" },
    ...topics.map((t) => ({ value: t.slug, label: t.name })),
  ];

  // 1. filter
  const filtered = problems.filter((problem) => {
    const matchesSearch = problem.title.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = topic === "all" || problem.topic.slug === topic;
    const matchesDifficulty = difficulty === "all" || problem.difficulty === difficulty;
    return matchesSearch && matchesTopic && matchesDifficulty;
  });

  // 2. sort (copy first so the original array is not changed)
  const sorted = [...filtered];
  if (sort === "easy-first") {
    sorted.sort((a, b) => difficultyRank[a.difficulty] - difficultyRank[b.difficulty]);
  } else if (sort === "hard-first") {
    sorted.sort((a, b) => difficultyRank[b.difficulty] - difficultyRank[a.difficulty]);
  } else if (sort === "time") {
    sorted.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
  } else if (sort === "title") {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }

  function clearFilters() {
    setSearch("");
    setTopic("all");
    setDifficulty("all");
    setSort("default");
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar value={search} onChange={setSearch} />
        <FilterSelect id="topic" label="Topic" value={topic} options={topicOptions} onChange={setTopic} />
        <FilterSelect
          id="difficulty"
          label="Difficulty"
          value={difficulty}
          options={difficultyOptions}
          onChange={setDifficulty}
        />
        <FilterSelect id="sort" label="Sort by" value={sort} options={sortOptions} onChange={setSort} />
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p className="text-sm text-slate-500">
          Showing {sorted.length} of {problems.length} problems
        </p>
        <Button variant="ghost" onClick={clearFilters}>
          Clear filters
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">No problems found</p>
          <p className="mt-2 text-sm text-slate-500">Try a different search or clear the filters.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((problem) => (
            <ProblemCard key={problem.slug} problem={problem} solved={isSolved(problem.slug)} />
          ))}
        </div>
      )}
    </section>
  );
}
