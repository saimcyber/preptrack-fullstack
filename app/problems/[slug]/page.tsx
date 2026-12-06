import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import HintReveal from "@/components/HintReveal";
import MarkSolvedButton from "@/components/MarkSolvedButton";
import ProblemCard from "@/components/ProblemCard";
import { prisma } from "@/lib/prisma";
import { problemCardSelect } from "@/lib/problems";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const problem = await prisma.problem.findUnique({
    where: { slug },
    select: { title: true, summary: true },
  });

  if (!problem) {
    return { title: "Problem not found" };
  }
  return { title: problem.title, description: problem.summary };
}

export default async function ProblemDetailPage({ params }: PageProps<"/problems/[slug]">) {
  const { slug } = await params;
  const problem = await prisma.problem.findUnique({
    where: { slug },
    include: { topic: true, companies: { select: { name: true } } },
  });

  // unknown slug shows the 404 page
  if (!problem) {
    notFound();
  }

  // Check if the logged-in user solved this problem.
  const user = await getSessionUser();
  let solved = false;
  if (user) {
    const row = await prisma.solved.findUnique({
      where: { userId_problemId: { userId: user.id, problemId: problem.id } },
    });
    solved = row !== null;
  }

  const related = await prisma.problem.findMany({
    where: { topicId: problem.topicId, NOT: { id: problem.id } },
    select: problemCardSelect,
  });

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Button href="/problems" variant="ghost" className="-ml-5">
            ← All problems
          </Button>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            {problem.topic.name}
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {problem.title}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Badge label={problem.difficulty} tone={problem.difficulty} />
            <Badge label={`~${problem.estimatedMinutes} min`} />
            {problem.companies.map((company) => (
              <Badge key={company.name} label={company.name} tone="brand" />
            ))}
          </div>
          <div className="mt-6">
            {user ? (
              <MarkSolvedButton problemId={problem.id} slug={problem.slug} solved={solved} />
            ) : (
              <Button href={`/login?callbackUrl=/problems/${problem.slug}`}>Log in to track progress</Button>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-12 sm:px-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Problem</h2>
            <p className="mt-3 leading-relaxed text-slate-600">{problem.description}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Examples</h2>
            <div className="mt-4 space-y-4">
              {problem.examples.map((example, index) => (
                <div key={index} className="rounded-xl bg-slate-50 p-4 font-mono text-sm">
                  <p className="text-xs font-semibold text-slate-400">Example {index + 1}</p>
                  <p className="mt-2 text-slate-700">
                    <span className="font-semibold">Input:</span> {example.input}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-semibold">Output:</span> {example.output}
                  </p>
                  {example.explanation && (
                    <p className="mt-1 text-slate-500">
                      <span className="font-semibold">Explanation:</span> {example.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Hints</h2>
            <div className="mt-4">
              <HintReveal hints={problem.hints} />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Constraints</h2>
            <ul className="mt-4 space-y-2">
              {problem.constraints.map((constraint) => (
                <li key={constraint} className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
                  {constraint}
                </li>
              ))}
            </ul>
          </div>

          {related.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-slate-900">More in {problem.topic.name}</h2>
              <div className="mt-4 space-y-4">
                {related.map((p) => (
                  <ProblemCard key={p.slug} problem={p} showSummary={false} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
