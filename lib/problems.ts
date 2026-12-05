// fields to select from Prisma when showing a ProblemCard
export const problemCardSelect = {
  slug: true,
  title: true,
  difficulty: true,
  summary: true,
  estimatedMinutes: true,
  topic: { select: { name: true, slug: true } },
} as const;
