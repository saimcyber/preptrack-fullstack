import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  try {
    const total = await prisma.problem.count();
    const rows = await prisma.solved.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      select: { problem: { select: { slug: true, title: true, difficulty: true } } },
    });
    const solved = rows.map((row) => row.problem);

    return NextResponse.json({ solvedCount: solved.length, total, solved });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
