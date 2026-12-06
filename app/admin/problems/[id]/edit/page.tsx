import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Button from "@/components/Button";
import ProblemForm from "@/components/ProblemForm";
import { updateProblem } from "@/lib/actions/admin";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Edit problem",
  description: "Edit an interview problem.",
};

export default async function EditProblemPage({ params }: PageProps<"/admin/problems/[id]/edit">) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const { id } = await params;
  if (!isValidId(id)) notFound();

  const problem = await prisma.problem.findUnique({
    where: { id },
    include: { companies: { select: { name: true } } },
  });
  if (!problem) notFound();

  const topics = await prisma.topic.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  // the form works with plain strings, so turn the arrays into text
  const values = {
    title: problem.title,
    slug: problem.slug,
    topicId: problem.topicId,
    difficulty: problem.difficulty,
    estimatedMinutes: String(problem.estimatedMinutes),
    summary: problem.summary,
    description: problem.description,
    hints: problem.hints.join("\n"),
    constraints: problem.constraints.join("\n"),
    examples: problem.examples
      .map((example) =>
        [example.input, example.output, example.explanation].filter((part) => part).join(" | ")
      )
      .join("\n"),
    companies: problem.companies.map((company) => company.name).join(", "),
  };

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Button href="/admin" variant="ghost" className="-ml-5">
            ← Admin
          </Button>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">Admin</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Edit problem
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <ProblemForm action={updateProblem.bind(null, problem.id)} topics={topics} problem={values} />
      </section>
    </>
  );
}
