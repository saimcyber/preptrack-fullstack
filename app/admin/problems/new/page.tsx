import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Button from "@/components/Button";
import ProblemForm from "@/components/ProblemForm";
import { createProblem } from "@/lib/actions/admin";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Add problem",
  description: "Add a new interview problem.",
};

export default async function NewProblemPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const topics = await prisma.topic.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Button href="/admin" variant="ghost" className="-ml-5">
            ← Admin
          </Button>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">Admin</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Add problem</h1>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ProblemForm action={createProblem} topics={topics} />
      </section>
    </>
  );
}
