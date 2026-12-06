import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Badge from "@/components/Badge";
import StatCard from "@/components/StatCard";
import { updateInterview } from "@/lib/actions/interviewer";
import { formatDate, statusTone } from "@/lib/booking-schema";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Interviewer",
  description: "See the mock interviews assigned to you and write feedback.",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

// The page for an interviewer.
// It shows only the bookings that an admin gave to this interviewer.
export default async function InterviewerPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/interviewer");
  }
  if (user.role !== "INTERVIEWER") {
    redirect("/forbidden");
  }

  // Only the bookings of this interviewer.
  const bookings = await prisma.booking.findMany({
    where: { interviewerId: user.id },
    orderBy: { date: "asc" },
    select: {
      id: true,
      date: true,
      timeSlot: true,
      level: true,
      notes: true,
      status: true,
      feedback: true,
      user: { select: { name: true } },
      topic: { select: { name: true } },
    },
  });

  const upcoming = bookings.filter((b) => b.status === "PENDING" || b.status === "CONFIRMED").length;
  const completed = bookings.filter((b) => b.status === "COMPLETED").length;

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Interviewer
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Your interviews
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            These are your mock interviews. Confirm each interview. Write feedback when the interview is complete.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard label="Upcoming" value={upcoming} accent="brand" />
          <StatCard label="Completed" value={completed} accent="emerald" />
        </div>

        {bookings.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">You have no interviews yet</p>
            <p className="mt-2 text-sm text-slate-500">An admin gives bookings to you.</p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{booking.user.name}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {booking.topic.name} · {booking.level}
                    </p>
                    <p className="text-sm text-slate-500">
                      {formatDate(booking.date)} at {booking.timeSlot}
                    </p>
                  </div>
                  <Badge label={booking.status} tone={statusTone(booking.status)} />
                </div>

                {booking.notes && (
                  <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                    <span className="font-semibold">Notes:</span> {booking.notes}
                  </p>
                )}

                {booking.status !== "CANCELLED" && (
                <form action={updateInterview.bind(null, booking.id)} className="mt-4 space-y-3">
                  <div>
                    <label htmlFor={`status-${booking.id}`} className="block text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      id={`status-${booking.id}`}
                      name="status"
                      defaultValue={booking.status === "COMPLETED" ? "COMPLETED" : "CONFIRMED"}
                      className={`${inputClass} mt-1.5 sm:w-60`}
                    >
                      <option value="CONFIRMED">Confirmed</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`feedback-${booking.id}`} className="block text-sm font-medium text-slate-700">
                      Feedback
                    </label>
                    <textarea
                      id={`feedback-${booking.id}`}
                      name="feedback"
                      rows={3}
                      maxLength={500}
                      defaultValue={booking.feedback ?? ""}
                      className={`${inputClass} mt-1.5`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
                  >
                    Save
                  </button>
                </form>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
