import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { bookingStatuses } from "@/lib/booking-schema";
import { getSessionUser, isValidId } from "@/lib/session";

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
  userId: true,
  interviewerId: true,
  user: { select: { id: true, name: true, email: true } },
  interviewer: { select: { id: true, name: true, email: true } },
  topic: { select: { id: true, name: true, slug: true } },
} as const;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id }, select: bookingSelect });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isOwner = booking.userId === user.id;
    const isInterviewer = booking.interviewerId === user.id;
    if (!isOwner && !isInterviewer && user.role !== "ADMIN") {
      return NextResponse.json({ error: "You are not allowed to see this booking." }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  let body: { status?: unknown; feedback?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const status = body.status;
  if (typeof status !== "string" || !(bookingStatuses as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  if (body.feedback !== undefined && typeof body.feedback !== "string") {
    return NextResponse.json({ error: "Feedback must be text." }, { status: 400 });
  }
  if (typeof body.feedback === "string" && body.feedback.length > 500) {
    return NextResponse.json({ error: "Feedback can be at most 500 characters." }, { status: 400 });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: { userId: true, interviewerId: true },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const isOwner = booking.userId === user.id;
    const isInterviewer = booking.interviewerId === user.id;
    const canManage = user.role === "ADMIN" || isInterviewer;

    // the owner may only cancel, and cannot write feedback
    if (!canManage) {
      if (!isOwner) {
        return NextResponse.json({ error: "You are not allowed to change this booking." }, { status: 403 });
      }
      if (status !== "CANCELLED" || body.feedback !== undefined) {
        return NextResponse.json({ error: "You can only cancel your own booking." }, { status: 403 });
      }
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: status as (typeof bookingStatuses)[number],
        ...(typeof body.feedback === "string" ? { feedback: body.feedback } : {}),
      },
      select: bookingSelect,
    });
    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id }, select: { userId: true } });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    if (booking.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "You are not allowed to delete this booking." }, { status: 403 });
    }

    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ message: "Booking deleted" });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
