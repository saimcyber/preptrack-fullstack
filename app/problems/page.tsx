import type { Metadata } from "next";
import ProblemExplorer from "@/components/ProblemExplorer";
import { prisma } from "@/lib/prisma";
import { problemCardSelect } from "@/lib/problems";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Problems",
  description: "Browse all interview problems and filter them by topic and difficulty.",
};

export default async function ProblemsPage({ searchParams }: PageProps<"/problems">) {
  // the topic cards on the home page link here with ?topic=arrays etc.
  const { topic } = await searchParams;

  const problems = await prisma.problem.findMany({
    select: problemCardSelect,
    orderBy: { createdAt: "asc" },
  });
  const topics = await prisma.topic.findMany({
    select: { slug: true, name: true },
    orderBy: { name: "asc" },
  });

  // Get the slugs of the problems that the logged-in user solved.
  // If nobody is logged in, the list is empty.
  const user = await getSessionUser();
  let solvedSlugs: string[] = [];
  if (user) {
    const solvedRows = await prisma.solved.findMany({
      where: { userId: user.id },
      select: { problem: { select: { slug: true } } },
    });
    solvedSlugs = solvedRows.map((row) => row.problem.slug);
  }

  // ignore topics that do not exist, like ?topic=abc
  const topicExists = topics.some((t) => t.slug === topic);
  const initialTopic = typeof topic === "string" && topicExists ? topic : "all";

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Problems
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            All problems
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            {problems.length} classic interview problems. Search by title or filter by topic and
            difficulty.
          </p>
        </div>
      </section>

      {/* key makes the explorer reset when the topic in the URL changes */}
      <ProblemExplorer
        key={initialTopic}
        problems={problems}
        topics={topics}
        initialTopic={initialTopic}
        solvedSlugs={solvedSlugs}
      />
    </>
  );
}
