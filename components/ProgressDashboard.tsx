"use client";

import { useState } from "react";
import Button from "./Button";
import ProblemCard from "./ProblemCard";
import ProgressBar from "./ProgressBar";
import SectionHeading from "./SectionHeading";
import StatCard from "./StatCard";
import { useProgress } from "./ProgressProvider";
import { problems, countByDifficulty, getProblemsByTopic } from "@/data/problems";
import { topics } from "@/data/topics";

export default function ProgressDashboard() {
  const { solvedIds, resetProgress } = useProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const solvedProblems = problems.filter((problem) => solvedIds.includes(problem.id));
  const total = problems.length;
  const percent = Math.round((solvedProblems.length / total) * 100);

  const easySolved = solvedProblems.filter((problem) => problem.difficulty === "Easy").length;
  const mediumSolved = solvedProblems.filter((problem) => problem.difficulty === "Medium").length;
  const hardSolved = solvedProblems.filter((problem) => problem.difficulty === "Hard").length;

  function handleReset() {
    resetProgress();
    setConfirmReset(false);
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">Overall</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
                {solvedProblems.length} of {total} solved
              </p>
            </div>
            <p className="text-4xl font-extrabold text-brand-600">{percent}%</p>
          </div>
          <div className="mt-6">
            <ProgressBar label="All problems" value={solvedProblems.length} max={total} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Easy solved" value={easySolved} hint={`out of ${countByDifficulty("Easy")}`} accent="emerald" />
          <StatCard label="Medium solved" value={mediumSolved} hint={`out of ${countByDifficulty("Medium")}`} accent="amber" />
          <StatCard label="Hard solved" value={hardSolved} hint={`out of ${countByDifficulty("Hard")}`} accent="rose" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-4 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">By difficulty</h2>
          <div className="mt-5 space-y-5">
            <ProgressBar label="Easy" value={easySolved} max={countByDifficulty("Easy")} color="emerald" />
            <ProgressBar label="Medium" value={mediumSolved} max={countByDifficulty("Medium")} color="amber" />
            <ProgressBar label="Hard" value={hardSolved} max={countByDifficulty("Hard")} color="rose" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">By topic</h2>
          <div className="mt-5 space-y-5">
            {topics.map((topic) => {
              const topicProblems = getProblemsByTopic(topic.slug);
              const topicSolved = topicProblems.filter((problem) => solvedIds.includes(problem.id)).length;
              return (
                <ProgressBar key={topic.slug} label={topic.name} value={topicSolved} max={topicProblems.length} />
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading eyebrow="Solved" title="Problems you have solved" />

        {solvedProblems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">No problems solved yet</p>
            <p className="mt-2 text-sm text-slate-500">Open a problem and click &quot;Mark as solved&quot;.</p>
            <Button href="/problems" className="mt-5">
              Browse problems
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solvedProblems.map((problem) => (
              <ProblemCard
                key={problem.id}
                problem={{ ...problem, slug: problem.id, topic: { slug: problem.topic, name: problem.topic } }}
                showSummary={false}
                solved
              />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
        {confirmReset ? (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-rose-600">Are you sure?</span>
            <Button variant="secondary" onClick={handleReset}>
              Yes
            </Button>
            <Button variant="ghost" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setConfirmReset(true)}>
            Reset progress
          </Button>
        )}
      </section>
    </>
  );
}
