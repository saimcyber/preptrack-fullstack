import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import StatCard from "@/components/StatCard";
import { deleteProblem } from "@/lib/actions/admin";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Admin",
  description: "Manage problems and mock interview bookings.",
};

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const userCount = await prisma.user.count();
  const problemCount = await prisma.problem.count();
  const bookingCount = await prisma.booking.count();
  const pendingCount = await prisma.booking.count({ where: { status: "PENDING" } });

  const problems = await prisma.problem.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      title: true,
      difficulty: true,
      topic: { select: { name: true } },
      _count: { select: { solvedBy: true } },
    },
  });

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">Admin</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Admin dashboard
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Add and edit problems, and look after the mock interview bookings.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Users" value={userCount} />
          <StatCard label="Problems" value={problemCount} accent="emerald" />
          <StatCard label="Bookings" value={bookingCount} accent="amber" />
          <StatCard label="Pending bookings" value={pendingCount} accent="rose" />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/admin/problems/new">Add problem</Button>
          <Button href="/admin/bookings" variant="secondary">
            Manage bookings
          </Button>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Times solved</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {problems.map((problem) => (
                <tr key={problem.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{problem.title}</td>
                  <td className="px-4 py-3 text-slate-600">{problem.topic.name}</td>
                  <td className="px-4 py-3">
                    <Badge label={problem.difficulty} tone={problem.difficulty} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{problem._count.solvedBy}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-4">
                      <Link
                        href={`/admin/problems/${problem.id}/edit`}
                        className="font-semibold text-brand-600 hover:text-brand-700"
                      >
                        Edit
                      </Link>
                      <form action={deleteProblem.bind(null, problem.id)}>
                        <button type="submit" className="font-semibold text-rose-600 hover:text-rose-700">
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
