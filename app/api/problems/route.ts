import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { problemSchema } from "@/lib/problem-schema";
import { problemCardSelect } from "@/lib/problems";
import { getSessionUser } from "@/lib/session";

const difficulties = ["Easy", "Medium", "Hard"];

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q");
  const topic = params.get("topic");
  const difficulty = params.get("difficulty");
  const page = Number(params.get("page") ?? "1");
  const limit = Number(params.get("limit") ?? "10");

  if (!Number.isInteger(page) || page < 1) {
    return NextResponse.json({ error: "page must be a positive number." }, { status: 400 });
  }
  if (!Number.isInteger(limit) || limit < 1) {
    return NextResponse.json({ error: "limit must be a positive number." }, { status: 400 });
  }
  if (difficulty && !difficulties.includes(difficulty)) {
    return NextResponse.json({ error: "difficulty must be Easy, Medium or Hard." }, { status: 400 });
  }

  const take = Math.min(limit, 50);

  // build the filter from the query params
  const where: {
    title?: { contains: string; mode: "insensitive" };
    topic?: { slug: string };
    difficulty?: "Easy" | "Medium" | "Hard";
  } = {};
  if (q) where.title = { contains: q, mode: "insensitive" };
  if (topic) where.topic = { slug: topic };
  if (difficulty) where.difficulty = difficulty as "Easy" | "Medium" | "Hard";

  try {
    const total = await prisma.problem.count({ where });
    const problems = await prisma.problem.findMany({
      where,
      select: { id: true, ...problemCardSelect },
      orderBy: { createdAt: "asc" },
      skip: (page - 1) * take,
      take,
    });

    return NextResponse.json({ problems, page, totalPages: Math.ceil(total / take), total });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only admins can add problems." }, { status: 403 });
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
    const sameSlug = await prisma.problem.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (sameSlug) {
      return NextResponse.json({ error: "A problem with this slug already exists." }, { status: 400 });
    }

    const topic = await prisma.topic.findUnique({ where: { id: data.topicId }, select: { id: true } });
    if (!topic) {
      return NextResponse.json({ error: "Topic not found." }, { status: 404 });
    }

    const problem = await prisma.problem.create({
      data: {
        ...data,
        companies: {
          connectOrCreate: companies.map((name) => ({ where: { name }, create: { name } })),
        },
      },
      select: { id: true, slug: true, title: true },
    });
    return NextResponse.json({ problem }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
