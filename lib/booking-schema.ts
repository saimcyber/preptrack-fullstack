import { z } from "zod";

// The values that a booking can have.
export const timeSlots = ["10:00 AM", "12:00 PM", "3:00 PM", "6:00 PM"] as const;
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export const bookingStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

// The rules for a new booking.
// The booking form and the bookings API both use these rules.
export const bookingSchema = z.object({
  topicId: z.string().regex(/^[a-f0-9]{24}$/i, "Select a topic."),
  date: z
    .string()
    .min(1, "Select a date.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date.")
    .refine((value) => {
      // Compare the date with today at 00:00 (UTC) on the server.
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return new Date(value + "T00:00:00.000Z") >= today;
    }, "Select a date that is not in the past."),
  timeSlot: z.enum(timeSlots, { error: "Select a time." }),
  level: z.enum(levels, { error: "Select your level." }),
  notes: z.string().max(300, "Notes can have 300 characters at most.").optional(),
});

// Changes a date to text, for example "7 Dec 2026".
// The app saves booking dates at 00:00 UTC, so this function shows them in UTC.
export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Gives the badge color for a booking status.
export function statusTone(status: string) {
  if (status === "CONFIRMED") return "brand";
  if (status === "COMPLETED") return "Easy";
  if (status === "CANCELLED") return "Hard";
  return "neutral";
}
