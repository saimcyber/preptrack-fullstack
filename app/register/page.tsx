import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Register",
  description: "Create a PrepTrack account.",
};

export default function RegisterPage() {
  return (
    <section className="bg-grid flex min-h-[75vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
          Get started
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Save your solved problems and book mock interviews.</p>

        <div className="mt-6">
          <RegisterForm />
        </div>
      </div>
    </section>
  );
}
