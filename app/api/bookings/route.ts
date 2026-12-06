import { NextResponse } from "next/server";
import type { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bookingSchema, bookingStatuses } from "@/lib/booking-schema";
import { getSessionUser } from "@/lib/session";

// The fields that the API gives back. The password is never selected.
const bookingSelect = {
  id: true,
  date: true,
  timeSlot: true,
  level: true,
  notes: true,
  status: true,
  feedback: true,
  createdAt: true,
  user: { select: { id: true, name: true, email: true } },
  interviewer: { select: { id: true, name: true, email: true } },
  topic: { select: { id: true, name: true, slug: true } },
} as const;

// GET /api/bookings
// Gives a list of bookings. You can add ?status=PENDING to filter the list.
//   USER        sees only their own bookings.
//   INTERVIEWER sees only the bookings that they must do.
//   ADMIN       sees all bookings.
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
  }

  const status = new URL(request.url).searchParams.get("status");
  if (status !== null && !(bookingStatuses as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "The status is not correct." }, { status: 400 });
  }

  const where: Prisma.BookingWhereInput = {};
  if (user.role === "USER") where.userId = user.id;
  if (user.role === "INTERVIEWER") where.interviewerId = user.id;
  if (status) where.status = status as BookingStatus;

  try {
    const bookings = await prisma.booking.findMany({
      where,
      select: bookingSelect,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  } catch {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}

// POST /api/bookings
// Makes a new booking for the logged-in user.
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The body is not correct JSON." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    const topic = await prisma.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
    if (!topic) {
      return NextResponse.json({ error: "The topic was not found." }, { status: 404 });
    }

    // The user id comes from the login, never from the body.
    const booking = await prisma.booking.create({
      data: {
        userId: user.id,
        topicId: topic.id,
        date: new Date(parsed.data.date + "T00:00:00.000Z"),
        timeSlot: parsed.data.timeSlot,
        level: parsed.data.level,
        notes: parsed.data.notes ?? "",
      },
      select: bookingSelect,
    });
    return NextResponse.json({ booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}
