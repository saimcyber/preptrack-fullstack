import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to track your progress and book mock interviews.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { callbackUrl } = await searchParams;

  return (
    <section className="bg-grid flex min-h-[75vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
          Welcome back
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Log in to PrepTrack</h1>
        <p className="mt-2 text-sm text-slate-500">Use your email and password.</p>

        <div className="mt-6">
          <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : ""} />
        </div>
      </div>
    </section>
  );
}
