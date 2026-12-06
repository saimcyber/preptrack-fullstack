"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/booking-schema";
import { getSessionUser, isValidId } from "@/lib/session";

export type BookingFormState = {
  error: string; // general error shown at the top of the form
  fieldErrors: { [field: string]: string }; // field name -> message
  values: { [field: string]: string }; // so the inputs keep what the user typed
};

// turn zod issues into { field: message }
function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: { [field: string]: string } = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

export async function createBooking(prevState: BookingFormState, formData: FormData): Promise<BookingFormState> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/mock-interview");
  }

  const values = {
    topicId: String(formData.get("topicId") ?? ""),
    date: String(formData.get("date") ?? ""),
    timeSlot: String(formData.get("timeSlot") ?? ""),
    level: String(formData.get("level") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };

  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "", fieldErrors: toFieldErrors(parsed.error.issues), values };
  }

  let bookingId = "";
  try {
    const topic = await prisma.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
    if (!topic) {
      return { error: "", fieldErrors: { topicId: "That topic does not exist." }, values };
    }

    // userId always comes from the session, never from the form
    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        topicId: topic.id,
        date: new Date(parsed.data.date + "T00:00:00.000Z"),
        timeSlot: parsed.data.timeSlot,
        level: parsed.data.level,
        notes: parsed.data.notes ?? "",
      },
      select: { id: true },
    });
    bookingId = booking.id;
  } catch {
    return { error: "Something went wrong. Please try again.", fieldErrors: {}, values };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard/bookings/" + bookingId);
}

export async function cancelBooking(id: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/dashboard/bookings/" + id);
  }
  if (!isValidId(id)) {
    redirect("/dashboard");
  }

  const booking = await prisma.booking.findUnique({
    where: { id },
    select: { userId: true, status: true },
  });
  if (!booking) {
    redirect("/dashboard");
  }

  // only the owner or an admin may cancel
  if (booking.userId !== user.id && user.role !== "ADMIN") {
    redirect("/forbidden");
  }

  if (booking.status === "PENDING" || booking.status === "CONFIRMED") {
    await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/bookings/" + id);
  redirect("/dashboard/bookings/" + id);
}
