import { z } from "zod";

export const timeSlots = ["10:00 AM", "12:00 PM", "3:00 PM", "6:00 PM"] as const;
export const levels = ["Beginner", "Intermediate", "Advanced"] as const;
export const bookingStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export const bookingSchema = z.object({
  topicId: z.string().regex(/^[a-f0-9]{24}$/i, "Please pick a topic."),
  date: z
    .string()
    .min(1, "Please pick a date.")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date.")
    .refine((value) => {
      // compare with today at 00:00 (on the server)
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return new Date(value + "T00:00:00.000Z") >= today;
    }, "The date cannot be in the past."),
  timeSlot: z.enum(timeSlots, { error: "Please pick a time slot." }),
  level: z.enum(levels, { error: "Please pick your level." }),
  notes: z.string().max(300, "Notes can be at most 300 characters.").optional(),
});

// booking dates are saved as midnight UTC, so show them in UTC too
export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// badge colour for each booking status
export function statusTone(status: string) {
  if (status === "CONFIRMED") return "brand";
  if (status === "COMPLETED") return "Easy";
  if (status === "CANCELLED") return "Hard";
  return "neutral";
}
