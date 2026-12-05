import type { Metadata } from "next";
import Button from "@/components/Button";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to open this page.",
};

export default function ForbiddenPage() {
  return (
    <section className="bg-grid flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <p className="font-mono text-7xl font-extrabold text-rose-600">403</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Access denied</h1>
        <p className="mt-3 text-slate-600">
          Your account does not have permission to open this page. If you think this is a mistake,
          log in with a different account.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href="/">Back to home</Button>
          <Button href="/dashboard" variant="secondary">
            My dashboard
          </Button>
        </div>
      </div>
    </section>
  );
}
