import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

// GET /api/me/progress
// Gives the progress of the logged-in user:
// the number of solved problems, the number of all problems and the solved list.
export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "You must log in first." }, { status: 401 });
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
    return NextResponse.json({ error: "An error occurred." }, { status: 500 });
  }
}
