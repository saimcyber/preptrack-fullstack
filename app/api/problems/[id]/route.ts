import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { problemSchema } from "@/lib/problem-schema";
import { getSessionUser, isValidId } from "@/lib/session";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  }

  try {
    const problem = await prisma.problem.findUnique({
      where: { id },
      include: { topic: { select: { name: true, slug: true } }, companies: { select: { name: true } } },
    });
    if (!problem) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }
    return NextResponse.json({ problem });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only admins can edit problems." }, { status: 403 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = problemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { companies = [], ...data } = parsed.data;

  try {
    const existing = await prisma.problem.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    // the slug may stay the same, but it cannot belong to another problem
    const sameSlug = await prisma.problem.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (sameSlug && sameSlug.id !== id) {
      return NextResponse.json({ error: "A problem with this slug already exists." }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: data.topicId }, select: { id: true } });
    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    // remove the old companies first, then connect the new ones
    await prisma.problem.update({ where: { id }, data: { companies: { set: [] } } });
    const problem = await prisma.problem.update({
      where: { id },
      data: {
        ...data,
        companies: {
          connectOrCreate: companies.map((name) => ({ where: { name }, create: { name } })),
        },
      },
      select: { id: true, slug: true, title: true },
    });
    return NextResponse.json({ problem });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only admins can delete problems." }, { status: 403 });
  }

  const { id } = await params;
  if (!isValidId(id)) {
    return NextResponse.json({ error: "Problem not found." }, { status: 404 });
  }

  try {
    const existing = await prisma.problem.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Problem not found." }, { status: 404 });
    }

    await prisma.problem.update({ where: { id }, data: { companies: { set: [] } } });
    await prisma.problem.delete({ where: { id } });
    return NextResponse.json({ message: "Problem deleted" });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
