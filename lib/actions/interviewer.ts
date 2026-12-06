"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

export async function updateInterview(bookingId: string, formData: FormData) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/interviewer");
  }
  if (user.role !== "INTERVIEWER" || !isValidId(bookingId)) {
    redirect("/forbidden");
  }

  // only the interviewer assigned to this booking may change it
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    select: { interviewerId: true, status: true },
  });
  if (!booking || booking.interviewerId !== user.id) {
    redirect("/forbidden");
  }

  // a cancelled booking cannot be changed any more
  if (booking.status === "CANCELLED") return;

  const status = String(formData.get("status") ?? "");
  const feedback = String(formData.get("feedback") ?? "").trim();

  if (status !== "CONFIRMED" && status !== "COMPLETED") return;
  if (feedback.length > 500) return;

  await prisma.booking.update({
    where: { id: bookingId },
    data: { status, feedback },
  });

  revalidatePath("/interviewer");
  revalidatePath("/dashboard/bookings/" + bookingId);
}
