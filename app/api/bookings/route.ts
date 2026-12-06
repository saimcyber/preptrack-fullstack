import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingSchema, bookingStatuses } from "@/lib/booking-schema";
import { getSessionUser } from "@/lib/session";

// never select the password of a user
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

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const status = new URL(request.url).searchParams.get("status");
  if (status !== null && !(bookingStatuses as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  // USER sees own bookings, INTERVIEWER sees assigned ones, ADMIN sees all
  const where: { userId?: string; interviewerId?: string; status?: (typeof bookingStatuses)[number] } = {};
  if (user.role === "USER") where.userId = user.id;
  if (user.role === "INTERVIEWER") where.interviewerId = user.id;
  if (status) where.status = status as (typeof bookingStatuses)[number];

  try {
    const bookings = await prisma.booking.findMany({
      where,
      select: bookingSelect,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ bookings });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  try {
    const topic = await prisma.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    // userId comes from the session, not from the body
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
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
