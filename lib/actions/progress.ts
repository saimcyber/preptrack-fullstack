"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionUser, isValidId } from "@/lib/session";

// mark a problem as solved, or undo it if it is already solved
export async function toggleSolved(problemId: string, slug: string) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?callbackUrl=/problems/" + slug);
  }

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

  revalidatePath("/problems/" + slug);
  revalidatePath("/problems");
  revalidatePath("/dashboard");
}
