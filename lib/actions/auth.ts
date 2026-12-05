"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { dashboardFor } from "@/lib/session";
import { loginSchema, registerSchema } from "@/lib/validations";

export type AuthFormState = {
  error: string; // general error shown at the top of the form
  fieldErrors: { [field: string]: string }; // field name -> message
  values: { [field: string]: string }; // so the inputs keep what the user typed
};

// turn zod issues into { field: message }
function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: { [field: string]: string } = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

// only allow redirects inside our own site
function safeCallbackUrl(url: string) {
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return "";
}

export async function registerUser(prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
  };
  const password = String(formData.get("password") ?? "");

  const parsed = registerSchema.safeParse({ ...values, password });
  if (!parsed.success) {
    return { error: "", fieldErrors: toFieldErrors(parsed.error.issues), values };
  }

  const email = parsed.data.email.toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "", fieldErrors: { email: "An account with this email already exists." }, values };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

  try {
    await prisma.user.create({
      data: { name: parsed.data.name, email, password: hashedPassword, role: "USER" },
    });
  } catch {
    return { error: "Something went wrong. Please try again.", fieldErrors: {}, values };
  }

  // log the new user in straight away
  await signIn("credentials", { email, password: parsed.data.password, redirectTo: "/dashboard" });
  return { error: "", fieldErrors: {}, values };
}

export async function loginUser(prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = { email: String(formData.get("email") ?? "") };
  const password = String(formData.get("password") ?? "");
  const callbackUrl = safeCallbackUrl(String(formData.get("callbackUrl") ?? ""));

  const parsed = loginSchema.safeParse({ email: values.email, password });
  if (!parsed.success) {
    return { error: "", fieldErrors: toFieldErrors(parsed.error.issues), values };
  }

  const email = parsed.data.email.toLowerCase();

  // find the role so we know which dashboard to open
  const user = await prisma.user.findUnique({ where: { email }, select: { role: true } });
  const redirectTo = callbackUrl || dashboardFor(user?.role ?? "USER");

  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Wrong email or password.", fieldErrors: {}, values };
    }
    // signIn throws a redirect when it works, so let that one through
    throw error;
  }
  return { error: "", fieldErrors: {}, values };
}

export async function logoutUser() {
  await signOut({ redirectTo: "/" });
}
