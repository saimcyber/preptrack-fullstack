"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { problemSchema } from "@/lib/problem-schema";
import { getSessionUser, isValidId } from "@/lib/session";

export type ProblemFormState = {
  error: string; // general error shown at the top of the form
  fieldErrors: { [field: string]: string }; // field name -> message
  values: { [field: string]: string }; // so the inputs keep what the admin typed
};

const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

// turn zod issues into { field: message }
function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: { [field: string]: string } = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

// one item per line, empty lines are skipped
function splitLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

// read the form fields as plain strings
function readValues(formData: FormData) {
  const names = [
    "title",
    "slug",
    "topicId",
    "difficulty",
    "estimatedMinutes",
    "summary",
    "description",
    "hints",
    "constraints",
    "examples",
    "companies",
  ];
  const values: { [field: string]: string } = {};
  for (const name of names) {
    values[name] = String(formData.get(name) ?? "");
  }
  return values;
}

// turn the form strings into the object the schema expects
// examples are written as: input | output | explanation
function readProblem(values: { [field: string]: string }) {
  const examples = splitLines(values.examples).map((line) => {
    const parts = line.split("|").map((part) => part.trim());
    return { input: parts[0] ?? "", output: parts[1] ?? "", explanation: parts[2] || undefined };
  });

  return {
    title: values.title,
    slug: values.slug,
    topicId: values.topicId,
    difficulty: values.difficulty,
    estimatedMinutes: values.estimatedMinutes,
    summary: values.summary,
    description: values.description,
    hints: splitLines(values.hints),
    constraints: splitLines(values.constraints),
    examples,
    companies: values.companies
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name !== ""),
  };
}

const notAllowed: ProblemFormState = { error: "You are not allowed to do this.", fieldErrors: {}, values: {} };

export async function createProblem(prevState: ProblemFormState, formData: FormData): Promise<ProblemFormState> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") return notAllowed;

  const values = readValues(formData);
  const raw = readProblem(values);

  const parsed = problemSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "", fieldErrors: toFieldErrors(parsed.error.issues), values };
  }

  // every example needs an input and an output
  if (parsed.data.examples.some((example) => example.input === "" || example.output === "")) {
    return { error: "", fieldErrors: { examples: "Write each example as: input | output | explanation" }, values };
  }

  const { companies = [], ...data } = parsed.data;

  try {
    const sameSlug = await prisma.problem.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (sameSlug) {
      return { error: "", fieldErrors: { slug: "This slug is already used." }, values };
    }

    const topic = await prisma.topic.findUnique({ where: { id: data.topicId }, select: { id: true } });
    if (!topic) {
      return { error: "", fieldErrors: { topicId: "That topic does not exist." }, values };
    }

    await prisma.problem.create({
      data: {
        ...data,
        companies: {
          connectOrCreate: companies.map((name) => ({ where: { name }, create: { name } })),
        },
      },
    });
  } catch {
    return { error: "Something went wrong. Please try again.", fieldErrors: {}, values };
  }

  revalidatePath("/admin");
  revalidatePath("/problems");
  redirect("/admin");
}

export async function updateProblem(
  id: string,
  prevState: ProblemFormState,
  formData: FormData
): Promise<ProblemFormState> {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") return notAllowed;

  const values = readValues(formData);

  if (!isValidId(id)) {
    return { error: "Problem not found.", fieldErrors: {}, values };
  }

  const parsed = problemSchema.safeParse(readProblem(values));
  if (!parsed.success) {
    return { error: "", fieldErrors: toFieldErrors(parsed.error.issues), values };
  }

  if (parsed.data.examples.some((example) => example.input === "" || example.output === "")) {
    return { error: "", fieldErrors: { examples: "Write each example as: input | output | explanation" }, values };
  }

  const { companies = [], ...data } = parsed.data;

  try {
    const existing = await prisma.problem.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return { error: "Problem not found.", fieldErrors: {}, values };
    }

    // the slug may stay the same, but not belong to another problem
    const sameSlug = await prisma.problem.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (sameSlug && sameSlug.id !== id) {
      return { error: "", fieldErrors: { slug: "This slug is already used." }, values };
    }

    const topic = await prisma.topic.findUnique({ where: { id: data.topicId }, select: { id: true } });
    if (!topic) {
      return { error: "", fieldErrors: { topicId: "That topic does not exist." }, values };
    }

    // remove the old companies first, then connect the new ones
    await prisma.problem.update({ where: { id }, data: { companies: { set: [] } } });
    await prisma.problem.update({
      where: { id },
      data: {
        ...data,
        companies: {
          connectOrCreate: companies.map((name) => ({ where: { name }, create: { name } })),
        },
      },
    });
  } catch {
    return { error: "Something went wrong. Please try again.", fieldErrors: {}, values };
  }

  revalidatePath("/admin");
  revalidatePath("/problems");
  redirect("/admin");
}

export async function deleteProblem(id: string) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/forbidden");
  }
  if (!isValidId(id)) {
    redirect("/admin");
  }

  const existing = await prisma.problem.findUnique({ where: { id }, select: { id: true } });
  if (existing) {
    await prisma.problem.update({ where: { id }, data: { companies: { set: [] } } });
    await prisma.problem.delete({ where: { id } });
  }

  revalidatePath("/admin");
  revalidatePath("/problems");
  redirect("/admin");
}

export async function updateBookingAdmin(id: string, formData: FormData) {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/forbidden");
  }
  if (!isValidId(id)) return;

  const status = String(formData.get("status") ?? "");
  const interviewerId = String(formData.get("interviewerId") ?? "");

  if (!(statuses as readonly string[]).includes(status)) return;

  // "" means no interviewer, otherwise it must be a real interviewer
  if (interviewerId !== "") {
    if (!isValidId(interviewerId)) return;
    const interviewer = await prisma.user.findUnique({
      where: { id: interviewerId },
      select: { role: true },
    });
    if (!interviewer || interviewer.role !== "INTERVIEWER") return;
  }

  const booking = await prisma.booking.findUnique({ where: { id }, select: { id: true } });
  if (!booking) return;

  await prisma.booking.update({
    where: { id },
    data: {
      status: status as (typeof statuses)[number],
      interviewerId: interviewerId === "" ? null : interviewerId,
    },
  });

  revalidatePath("/admin/bookings");
}
