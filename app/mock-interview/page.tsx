import type { Metadata } from "next";
import { redirect } from "next/navigation";
import InterviewForm from "@/components/InterviewForm";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Mock Interview",
  description: "Book a practice coding interview and get feedback afterwards.",
};

const expectations = [
  "A video call of 45 minutes",
  "One or two problems from the topic that you select",
  "Feedback from the interviewer after the call",
];

// The page to book a mock interview. A user must log in to see it.
export default async function MockInterviewPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/mock-interview");
  }

  const topics = await prisma.topic.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Mock interview
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Book a practice interview
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Select a date, a time and a topic. Practice how to explain your thinking before a real interview.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-3">
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">What to expect</h2>
          <ul className="mt-4 space-y-3">
            {expectations.map((item) => (
              <li key={item} className="flex gap-2 text-sm text-slate-600">
                <span className="text-brand-600">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <InterviewForm topics={topics} userName={user.name} userEmail={user.email} />
        </div>
      </section>
    </>
  );
}
