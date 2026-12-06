import { z } from "zod";

export const problemSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(100, "Title is too long."),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug can only have lowercase letters, numbers and dashes."),
  difficulty: z.enum(["Easy", "Medium", "Hard"], { error: "Please pick a difficulty." }),
  summary: z
    .string()
    .trim()
    .min(5, "Summary must be at least 5 characters.")
    .max(200, "Summary can be at most 200 characters."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(3000, "Description can be at most 3000 characters."),
  topicId: z.string().length(24, "Please pick a topic."),
  estimatedMinutes: z.coerce
    .number({ error: "Enter the estimated minutes." })
    .int("Minutes must be a whole number.")
    .min(1, "Minutes must be at least 1.")
    .max(180, "Minutes can be at most 180."),
  hints: z.array(z.string()).min(1, "Add at least one hint."),
  constraints: z.array(z.string()),
  examples: z.array(
    z.object({
      input: z.string(),
      output: z.string(),
      explanation: z.string().optional(),
    })
  ),
  companies: z.array(z.string()).optional(),
});
