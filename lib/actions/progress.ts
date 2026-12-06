"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

// Marks a problem as solved for the logged-in user.
// If the problem is already solved, this function removes the mark.
export async function toggleSolved(problemId: string, slug: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/problems/" + slug);
  }

  // A bad id makes Prisma fail, so check the id first.
  if (!isValidId(problemId)) return;

  const problem = await prisma.problem.findUnique({ where: { id: problemId }, select: { id: true } });
  if (!problem) return;

  const existing = await prisma.solved.findUnique({
    where: { userId_problemId: { userId: user.id, problemId } },
  });

  if (existing) {
    await prisma.solved.delete({ where: { id: existing.id } });
  } else {
    await prisma.solved.create({ data: { userId: user.id, problemId } });
  }

  // Make the pages that show this data load again.
  revalidatePath("/problems/" + slug);
  revalidatePath("/problems");
  revalidatePath("/dashboard");
}
