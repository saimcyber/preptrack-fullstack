"use client";

import { useActionState } from "react";
import FormField from "./FormField";
import type { ProblemFormState } from "@/lib/actions/admin";

interface ProblemFormProps {
  action: (prevState: ProblemFormState, formData: FormData) => Promise<ProblemFormState>;
  topics: { id: string; name: string }[];
  // existing values when editing (all strings, as they appear in the form)
  problem?: { [field: string]: string };
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

export default function ProblemForm({ action, topics, problem }: ProblemFormProps) {
  const initialState: ProblemFormState = { error: "", fieldErrors: {}, values: problem ?? {} };
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      {state.error && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </p>
      )}

      <FormField label="Title" htmlFor="title" error={state.fieldErrors.title}>
        <input id="title" name="title" type="text" defaultValue={state.values.title} className={inputClass} />
      </FormField>

      <FormField
        label="Slug"
        htmlFor="slug"
        error={state.fieldErrors.slug}
        hint="Lowercase letters, numbers and dashes, for example two-sum"
      >
        <input id="slug" name="slug" type="text" defaultValue={state.values.slug} className={inputClass} />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-3">
        <FormField label="Topic" htmlFor="topicId" error={state.fieldErrors.topicId}>
          <select id="topicId" name="topicId" defaultValue={state.values.topicId ?? ""} className={inputClass}>
            <option value="">Select a topic</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Difficulty" htmlFor="difficulty" error={state.fieldErrors.difficulty}>
          <select
            id="difficulty"
            name="difficulty"
            defaultValue={state.values.difficulty ?? ""}
            className={inputClass}
          >
            <option value="">Select difficulty</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </FormField>

        <FormField label="Estimated minutes" htmlFor="estimatedMinutes" error={state.fieldErrors.estimatedMinutes}>
          <input
            id="estimatedMinutes"
            name="estimatedMinutes"
            type="number"
            defaultValue={state.values.estimatedMinutes}
            className={inputClass}
          />
        </FormField>
      </div>

      <FormField label="Summary" htmlFor="summary" error={state.fieldErrors.summary} hint="Short text for the problem card">
        <input id="summary" name="summary" type="text" defaultValue={state.values.summary} className={inputClass} />
      </FormField>

      <FormField label="Description" htmlFor="description" error={state.fieldErrors.description}>
        <textarea
          id="description"
          name="description"
          rows={5}
          defaultValue={state.values.description}
          className={inputClass}
        />
      </FormField>

      <FormField label="Hints" htmlFor="hints" error={state.fieldErrors.hints} hint="One hint per line">
        <textarea id="hints" name="hints" rows={4} defaultValue={state.values.hints} className={inputClass} />
      </FormField>

      <FormField
        label="Constraints"
        htmlFor="constraints"
        error={state.fieldErrors.constraints}
        hint="One constraint per line"
      >
        <textarea
          id="constraints"
          name="constraints"
          rows={3}
          defaultValue={state.values.constraints}
          className={inputClass}
        />
      </FormField>

      <FormField
        label="Examples"
        htmlFor="examples"
        error={state.fieldErrors.examples}
        hint="One example per line: input | output | explanation (explanation is optional)"
      >
        <textarea
          id="examples"
          name="examples"
          rows={4}
          defaultValue={state.values.examples}
          className={`${inputClass} font-mono`}
        />
      </FormField>

      <FormField
        label="Companies"
        htmlFor="companies"
        error={state.fieldErrors.companies}
        hint="Separate with commas, for example Google, Amazon"
      >
        <input
          id="companies"
          name="companies"
          type="text"
          defaultValue={state.values.companies}
          className={inputClass}
        />
      </FormField>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Saving..." : "Save problem"}
      </button>
    </form>
  );
}
