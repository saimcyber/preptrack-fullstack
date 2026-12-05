import { auth } from "@/auth";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string; // "USER" | "ADMIN" | "INTERVIEWER"
};

// returns the logged in user or null. Use it in pages, route handlers and server actions.
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    role: session.user.role,
  };
}

// MongoDB ids are 24 hex characters. Prisma throws an error for anything else,
// so check first and return 404 instead.
export function isValidId(id: string) {
  return /^[a-f0-9]{24}$/i.test(id);
}

// where each role goes after login
export function dashboardFor(role: string) {
  if (role === "ADMIN") return "/admin";
  if (role === "INTERVIEWER") return "/interviewer";
  return "/dashboard";
}
