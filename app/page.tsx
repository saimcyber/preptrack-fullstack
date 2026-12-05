import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/Button";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import TopicCard from "@/components/TopicCard";
import ProblemCard from "@/components/ProblemCard";
import { prisma } from "@/lib/prisma";
import { problemCardSelect } from "@/lib/problems";

export const metadata: Metadata = {
  title: "PrepTrack · Coding Interview Prep Tracker",
  description: "Practise coding interview problems by topic and difficulty and track what you have solved.",
};

const featuredIds = [
  "two-sum",
  "valid-parentheses",
  "number-of-islands",
  "coin-change",
  "validate-bst",
  "minimum-window-substring",
];

export default async function Home() {
  // read everything from the database
  const topics = await prisma.topic.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { problems: true } } },
  });
  const totalProblems = await prisma.problem.count();
  const easyCount = await prisma.problem.count({ where: { difficulty: "Easy" } });
  const mediumCount = await prisma.problem.count({ where: { difficulty: "Medium" } });
  const hardCount = await prisma.problem.count({ where: { difficulty: "Hard" } });
  const featured = await prisma.problem.findMany({
    where: { slug: { in: featuredIds } },
    select: problemCardSelect,
  });

  return (
    <>
      {/* hero */}
      <section className="bg-grid relative overflow-hidden border-b border-slate-200">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/60 via-transparent to-slate-50" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 font-mono text-xs font-medium text-brand-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {totalProblems} curated interview problems
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Crack your next <span className="text-brand-600">coding interview</span>, one problem at a time.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              PrepTrack groups the most asked interview questions by topic and difficulty. Read the
              problem, use the hints, mark it solved and watch your progress grow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/problems">Browse problems</Button>
              <Button href="/mock-interview" variant="secondary">
                Book a mock interview
              </Button>
            </div>
          </div>

          {/* small preview card on the right */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-brand-100/60">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 font-mono text-xs text-slate-400">todays-plan.ts</span>
            </div>
            <ul className="mt-5 space-y-3">
              {topics.slice(0, 4).map((topic, index) => (
                <li
                  key={topic.slug}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <Image src={topic.icon} alt="" width={36} height={36} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">{topic.name}</p>
                    <div className="mt-1.5 h-1.5 rounded-full bg-slate-200">
                      <div
                        className="h-1.5 rounded-full bg-brand-500"
                        style={{ width: `${90 - index * 20}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-400">{90 - index * 20}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* stats */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total problems" value={totalProblems} hint="Hand-picked classics" />
          <StatCard label="Easy" value={easyCount} accent="emerald" hint="Warm-up level" />
          <StatCard label="Medium" value={mediumCount} accent="amber" hint="Most interviews" />
          <StatCard label="Hard" value={hardCount} accent="rose" hint="Stretch goals" />
        </div>
      </section>

      {/* topics */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="Topics"
          title="Practise by topic"
          subtitle="Pick a topic to see all of its problems on the listing page."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => (
            <TopicCard
              key={topic.slug}
              topic={topic}
              problemCount={topic._count.problems}
            />
          ))}
        </div>
      </section>

      {/* featured problems */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Start here"
            title="Featured problems"
            subtitle="A good mix of difficulties to begin your prep."
          />
          <Button href="/problems" variant="ghost">
            View all →
          </Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((problem) => (
            <ProblemCard key={problem.slug} problem={problem} />
          ))}
        </div>
      </section>

      {/* call to action */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <div className="rounded-3xl bg-brand-900 px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">Ready for the real thing?</h2>
          <p className="mx-auto mt-3 max-w-xl text-brand-100">
            Book a free mock interview slot and practise explaining your solutions out loud.
          </p>
          <div className="mt-6 flex justify-center">
            <Button href="/mock-interview" variant="secondary">
              Book a mock interview
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
