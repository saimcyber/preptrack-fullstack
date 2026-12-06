"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/booking-schema";
import { getSessionUser, isValidId } from "@/lib/session";

// The result that the booking form shows to the user.
export type BookingFormState = {
  error: string; // one message for the whole form
  fieldErrors: { [field: string]: string }; // one message for each field
  values: { [field: string]: string }; // the text that the user typed
};

// Changes the zod errors to { field: message }.
// Only the first error of each field is kept.
function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: { [field: string]: string } = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

// Makes a new booking from the booking form.
// If the data is not correct, it gives the errors back to the form.
// If the data is correct, it opens the page of the new booking.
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
      return { error: "", fieldErrors: { topicId: "This topic does not exist." }, values };
    }

    // The user id comes from the login, never from the form.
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
    return { error: "An error occurred. Try again.", fieldErrors: {}, values };
  }

  // The redirect is outside the try block, because redirect works with an error.
  revalidatePath("/dashboard");
  redirect("/dashboard/bookings/" + bookingId);
}

// Cancels a booking.
// Only the owner of the booking or an admin can do this.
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

  if (booking.userId !== user.id && user.role !== "ADMIN") {
    redirect("/forbidden");
  }

  // Only a booking that is not finished can be cancelled.
  if (booking.status === "PENDING" || booking.status === "CONFIRMED") {
    await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/bookings/" + id);
  redirect("/dashboard/bookings/" + id);
}
