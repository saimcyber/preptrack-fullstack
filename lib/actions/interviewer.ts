"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

// Saves the status and the feedback of an interview.
// Only the interviewer who has this booking can do this.
export async function updateInterview(bookingId: string, formData: FormData) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/interviewer");
  }
  if (user.role !== "INTERVIEWER" || !isValidId(bookingId)) {
    redirect("/forbidden");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { interviewerId: true, status: true },
  });
  if (!booking || booking.interviewerId !== user.id) {
    redirect("/forbidden");
  }

  // Do not change a booking that the student cancelled.
  if (booking.status === "CANCELLED") return;

  const status = String(formData.get("status") ?? "");
  const feedback = String(formData.get("feedback") ?? "").trim();

  // An interviewer can only set these two statuses.
  if (status !== "CONFIRMED" && status !== "COMPLETED") return;
  if (feedback.length > 500) return;

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status, feedback },
  });

  revalidatePath("/interviewer");
  revalidatePath("/dashboard/bookings/" + bookingId);
}
