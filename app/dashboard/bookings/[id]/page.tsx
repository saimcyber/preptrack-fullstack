import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Badge from "@/components/Badge";
import Button from "@/components/Button";
import { cancelBooking } from "@/lib/actions/bookings";
import { formatDate, statusTone } from "@/lib/booking-schema";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

export const metadata: Metadata = {
  title: "Booking",
  description: "Details of your mock interview booking.",
};

// The page of one booking.
// Only the owner of the booking and an admin can see it.
export default async function BookingDetailPage({ params }: PageProps<"/dashboard/bookings/[id]">) {
  const { id } = await params;

  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard/bookings/" + id);
  }

  // A bad id makes Prisma fail, so show the "not found" page first.
  if (!isValidId(id)) {
    notFound();
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      date: true,
      timeSlot: true,
      level: true,
      notes: true,
      status: true,
      feedback: true,
      topic: { select: { name: true } },
      interviewer: { select: { name: true } },
    },
  });

  if (!booking) {
    notFound();
  }

  // The booking of another user shows the same page as a booking that does not exist.
  if (booking.userId !== user.id && user.role !== "ADMIN") {
    notFound();
  }

  const canCancel = booking.status === "PENDING" || booking.status === "CONFIRMED";

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Button href="/dashboard" variant="ghost" className="-ml-5">
            ← Dashboard
          </Button>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            Booking
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            {booking.topic.name} interview
          </h1>
          <div className="mt-5">
            <Badge label={booking.status} tone={statusTone(booking.status)} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Details</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Date</dt>
              <dd className="font-semibold text-slate-900">{formatDate(booking.date)}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Time</dt>
              <dd className="font-semibold text-slate-900">{booking.timeSlot}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Topic</dt>
              <dd className="font-semibold text-slate-900">{booking.topic.name}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Level</dt>
              <dd className="font-semibold text-slate-900">{booking.level}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Interviewer</dt>
              <dd className="font-semibold text-slate-900">
                {booking.interviewer ? booking.interviewer.name : "Not assigned yet"}
              </dd>
            </div>
          </dl>
          {booking.notes && (
            <div className="mt-4 text-sm">
              <p className="text-slate-500">Your notes</p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{booking.notes}</p>
            </div>
          )}
        </div>

        {booking.feedback && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Feedback</h2>
            <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{booking.feedback}</p>
          </div>
        )}

        {canCancel && (
          <form action={cancelBooking.bind(null, booking.id)}>
            <Button type="submit" variant="secondary">
              Cancel booking
            </Button>
          </form>
        )}
      </section>
    </>
  );
}
