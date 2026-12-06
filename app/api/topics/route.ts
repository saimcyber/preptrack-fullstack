import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const topics = await prisma.topic.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        icon: true,
        _count: { select: { problems: true } },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json({ topics });
  } catch {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
