import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import ProblemCard from "@/components/ProblemCard";
import ProgressBar from "@/components/ProgressBar";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { formatDate, statusTone } from "@/lib/booking-schema";
import { prisma } from "@/lib/prisma";
import { problemCardSelect } from "@/lib/problems";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "See your solved problems, progress by topic and your mock interview bookings.",
};

// The dashboard of the logged-in user.
// It shows the solved problems, the progress and the bookings of this user.
export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard");
  }

  // All problems. Only the fields that we need to count are selected.
  const allProblems = await prisma.problem.findMany({
    select: { id: true, difficulty: true, topic: { select: { slug: true, name: true } } },
  });

  // The problems that this user solved. The newest are first.
  const solvedRows = await prisma.solved.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { problem: { select: { id: true, ...problemCardSelect } } },
  });
  const solvedProblems = solvedRows.map((row) => row.problem);
  const solvedIds = solvedProblems.map((p) => p.id);

  // Only the bookings of this user.
  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      date: true,
      timeSlot: true,
      status: true,
      topic: { select: { name: true } },
    },
  });

  const total = allProblems.length;
  const percent = total > 0 ? Math.round((solvedProblems.length / total) * 100) : 0;

  // Counts all problems with this difficulty.
  function totalByDifficulty(difficulty: string) {
    return allProblems.filter((p) => p.difficulty === difficulty).length;
  }
  // Counts the solved problems with this difficulty.
  function solvedByDifficulty(difficulty: string) {
    return solvedProblems.filter((p) => p.difficulty === difficulty).length;
  }

  // For each topic: the number of problems and the number of solved problems.
  const topicStats: { slug: string; name: string; total: number; solved: number }[] = [];
  for (const problem of allProblems) {
    let stat = topicStats.find((t) => t.slug === problem.topic.slug);
    if (!stat) {
      stat = { slug: problem.topic.slug, name: problem.topic.name, total: 0, solved: 0 };
      topicStats.push(stat);
    }
    stat.total += 1;
    if (solvedIds.includes(problem.id)) stat.solved += 1;
  }
  topicStats.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Dashboard
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Welcome back, {user.name}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            See your solved problems and your mock interviews in one place.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading eyebrow="Progress" title="Your progress" />

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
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
          <StatCard
            label="Easy solved"
            value={solvedByDifficulty("Easy")}
            hint={`out of ${totalByDifficulty("Easy")}`}
            accent="emerald"
          />
          <StatCard
            label="Medium solved"
            value={solvedByDifficulty("Medium")}
            hint={`out of ${totalByDifficulty("Medium")}`}
            accent="amber"
          />
          <StatCard
            label="Hard solved"
            value={solvedByDifficulty("Hard")}
            hint={`out of ${totalByDifficulty("Hard")}`}
            accent="rose"
          />
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">By topic</h2>
          <div className="mt-5 space-y-5">
            {topicStats.map((topic) => (
              <ProgressBar key={topic.slug} label={topic.name} value={topic.solved} max={topic.total} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading eyebrow="Solved" title="Problems you have solved" />

        {solvedProblems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">No problems solved yet</p>
            <p className="mt-2 text-sm text-slate-500">Open a problem. Then click &quot;Mark as solved&quot;.</p>
            <Button href="/problems" className="mt-5">
              Browse problems
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {solvedProblems.map((problem) => (
              <ProblemCard key={problem.slug} problem={problem} showSummary={false} solved />
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
        <SectionHeading eyebrow="Bookings" title="Your mock interviews" />

        {bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">No bookings yet</p>
            <p className="mt-2 text-sm text-slate-500">Book a practice interview to get feedback.</p>
            <Button href="/mock-interview" className="mt-5">
              Book an interview
            </Button>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">{booking.topic.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {formatDate(booking.date)} at {booking.timeSlot}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge label={booking.status} tone={statusTone(booking.status)} />
                  <Link
                    href={`/dashboard/bookings/${booking.id}`}
                    className="text-sm font-semibold text-brand-600 hover:text-brand-700"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
