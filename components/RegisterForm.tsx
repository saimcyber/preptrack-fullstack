"use client";

import { useActionState } from "react";
import Link from "next/link";
import FormField from "./FormField";
import { registerUser, AuthFormState } from "@/lib/actions/auth";

const initialState: AuthFormState = { error: "", fieldErrors: {}, values: {} };

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerUser, initialState);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      )}

      <FormField label="Full name" htmlFor="name" error={state.fieldErrors.name}>
        <input id="name" name="name" type="text" defaultValue={state.values.name} className={inputClass} />
      </FormField>

      <FormField label="Email" htmlFor="email" error={state.fieldErrors.email}>
        <input id="email" name="email" type="email" defaultValue={state.values.email} className={inputClass} />
      </FormField>

      <FormField
        label="Password"
        htmlFor="password"
        error={state.fieldErrors.password}
        hint="At least 6 characters."
      >
        <input id="password" name="password" type="password" className={inputClass} />
      </FormField>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
      >
        {pending ? "Creating account..." : "Create account"}
      </button>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Log in
        </Link>
      </p>
    </form>
  );
}
