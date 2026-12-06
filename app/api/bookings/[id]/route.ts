import { NextResponse } from "next/server";
import type { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bookingStatuses } from "@/lib/booking-schema";
import { getSessionUser, isValidId } from "@/lib/session";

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
  userId: true,
  interviewerId: true,
  user: { select: { id: true, name: true, email: true } },
  interviewer: { select: { id: true, name: true, email: true } },
  topic: { select: { id: true, name: true, slug: true } },
} as const;

type RouteContext = { params: Promise<{ id: string }> };

// Status codes in this file:
//   401  The user is not logged in.
//   403  The user is logged in, but cannot use this booking.
//   404  The id is not correct, or the booking does not exist.

// GET /api/bookings/:id
// Gives one booking to its owner, to its interviewer or to an admin.
export async function GET(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id }, select: bookingSelect });
    if (!booking) {
      return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
    }

    const isOwner = booking.userId === user.id;
    const isInterviewer = booking.interviewerId === user.id;
    if (!isOwner && !isInterviewer && user.role !== "ADMIN") {
      return NextResponse.json({ error: "You cannot see this booking." }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}

// PATCH /api/bookings/:id
// Body: { status, feedback? }
//   ADMIN and the interviewer of the booking can set any status and the feedback.
//   The owner can only set the status CANCELLED.
export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
  }

  let body: { status?: unknown; feedback?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The body is not correct JSON." }, { status: 400 });
  }

  const status = body.status;
  if (typeof status !== "string" || !(bookingStatuses as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "The status is not correct." }, { status: 400 });
  }
  if (body.feedback !== undefined && typeof body.feedback !== "string") {
    return NextResponse.json({ error: "The feedback must be text." }, { status: 400 });
  }
  if (typeof body.feedback === "string" && body.feedback.length > 500) {
    return NextResponse.json({ error: "The feedback can have 500 characters at most." }, { status: 400 });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id },
      select: { userId: true, interviewerId: true },
    });
    if (!booking) {
      return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
    }

    const isOwner = booking.userId === user.id;
    const isInterviewer = booking.interviewerId === user.id;
    const canManage = user.role === "ADMIN" || isInterviewer;

    if (!canManage) {
      if (!isOwner) {
        return NextResponse.json({ error: "You cannot change this booking." }, { status: 403 });
      }
      if (status !== "CANCELLED" || body.feedback !== undefined) {
        return NextResponse.json({ error: "You can only cancel your booking." }, { status: 403 });
      }
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: status as BookingStatus,
        ...(typeof body.feedback === "string" ? { feedback: body.feedback } : {}),
      },
      select: bookingSelect,
    });
    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}

// DELETE /api/bookings/:id
// Deletes a booking. Only the owner or an admin can do this.
export async function DELETE(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
  }

  try {
    const booking = await prisma.booking.findUnique({ where: { id }, select: { userId: true } });
    if (!booking) {
      return NextResponse.json({ error: "The booking was not found." }, { status: 404 });
    }

    if (booking.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "You cannot delete this booking." }, { status: 403 });
    }

    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ message: "Booking deleted" });
  } catch {
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}
