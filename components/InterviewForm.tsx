"use client";

import { useActionState, useState } from "react";
import FormField from "./FormField";
import { createBooking, BookingFormState } from "@/lib/actions/bookings";
import { timeSlots, levels } from "@/lib/booking-schema";

interface InterviewFormProps {
  topics: { id: string; name: string }[];
  userName: string;
  userEmail: string;
}

const initialState: BookingFormState = { error: "", fieldErrors: {}, values: {} };

const inputClass =
  "w-full rounded-xl border bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

// The form to book a mock interview.
// The topics come from the database. The name and email are for display only.
export default function InterviewForm({ topics, userName, userEmail }: InterviewFormProps) {
  const [state, formAction, pending] = useActionState(createBooking, initialState);
  const [notesLength, setNotesLength] = useState(0);

  // Gives a red border to a field that has an error.
  function borderClass(field: string) {
    return state.fieldErrors[field] ? "border-rose-300" : "border-slate-200";
  }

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

      <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
        Booking as <span className="font-semibold text-slate-900">{userName}</span> ({userEmail})
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Date" htmlFor="date" error={state.fieldErrors.date}>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={state.values.date}
            className={`${inputClass} ${borderClass("date")}`}
          />
        </FormField>

        <FormField label="Time slot" htmlFor="timeSlot" error={state.fieldErrors.timeSlot}>
          <select
            id="timeSlot"
            name="timeSlot"
            defaultValue={state.values.timeSlot ?? ""}
            className={`${inputClass} ${borderClass("timeSlot")}`}
          >
            <option value="">Select a time</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <FormField label="Topic" htmlFor="topicId" error={state.fieldErrors.topicId}>
        <select
          id="topicId"
          name="topicId"
          defaultValue={state.values.topicId ?? ""}
          className={`${inputClass} ${borderClass("topicId")}`}
        >
          <option value="">Select a topic</option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Your level" htmlFor="level-Beginner" error={state.fieldErrors.level}>
        <div className="flex flex-wrap gap-3">
          {levels.map((level) => (
            <label
              key={level}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${borderClass("level")}`}
            >
              <input
                id={`level-${level}`}
                type="radio"
                name="level"
                value={level}
                defaultChecked={state.values.level === level}
                className="accent-brand-600"
              />
              {level}
            </label>
          ))}
        </div>
      </FormField>

      <FormField
        label="Notes (optional)"
        htmlFor="notes"
        error={state.fieldErrors.notes}
        hint={`${notesLength}/300`}
      >
        <textarea
          id="notes"
          name="notes"
          rows={4}
          defaultValue={state.values.notes}
          onChange={(e) => setNotesLength(e.target.value.length)}
          placeholder="Anything you want the interviewer to focus on?"
          className={`${inputClass} ${borderClass("notes")}`}
        />
      </FormField>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Saving..." : "Book interview"}
      </button>
    </form>
  );
}
