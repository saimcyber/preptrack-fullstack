import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Badge from "@/components/Badge";
import BookingAdminForm from "@/components/BookingAdminForm";
import Button from "@/components/Button";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Manage bookings",
  description: "Change the status of bookings and assign interviewers.",
};

function statusTone(status: string) {
  if (status === "CONFIRMED") return "brand";
  if (status === "COMPLETED") return "Easy";
  if (status === "CANCELLED") return "Hard";
  return "neutral";
}

export default async function AdminBookingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/forbidden");

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      date: true,
      timeSlot: true,
      level: true,
      status: true,
      interviewerId: true,
      user: { select: { name: true, email: true } },
      topic: { select: { name: true } },
      interviewer: { select: { name: true } },
    },
  });

  const interviewers = await prisma.user.findMany({
    where: { role: "INTERVIEWER" },
    select: { id: true, name: true },
  });

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <Button href="/admin" variant="ghost" className="-ml-5">
            ← Admin
          </Button>
          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">Admin</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Bookings</h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            {bookings.length} bookings. Change the status or assign an interviewer.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">No bookings yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{booking.user.name}</p>
                    <p className="text-sm text-slate-500">{booking.user.email}</p>
                  </div>
                  <Badge label={booking.status} tone={statusTone(booking.status)} />
                </div>

                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-5">
                  <div>
                    <dt className="text-slate-500">Topic</dt>
                    <dd className="font-medium text-slate-900">{booking.topic.name}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Date</dt>
                    <dd className="font-medium text-slate-900">
                      {booking.date.toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Time</dt>
                    <dd className="font-medium text-slate-900">{booking.timeSlot}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Level</dt>
                    <dd className="font-medium text-slate-900">{booking.level}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Interviewer</dt>
                    <dd className="font-medium text-slate-900">
                      {booking.interviewer ? booking.interviewer.name : "Not assigned"}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <BookingAdminForm
                    booking={{ id: booking.id, status: booking.status, interviewerId: booking.interviewerId }}
                    interviewers={interviewers}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
