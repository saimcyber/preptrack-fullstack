"use client";

import { useState } from "react";
import Button from "./Button";
import FormField from "./FormField";
import { topics, getTopicBySlug } from "@/data/topics";

interface FormData {
  fullName: string;
  email: string;
  date: string;
  timeSlot: string;
  topic: string;
  level: string;
  notes: string;
}

// field name -> error message
type FormErrors = { [field: string]: string };

const emptyForm: FormData = {
  fullName: "",
  email: "",
  date: "",
  timeSlot: "",
  topic: "",
  level: "",
  notes: "",
};

const timeSlots = ["10:00 AM", "12:00 PM", "3:00 PM", "6:00 PM"];
const levels = ["Beginner", "Intermediate", "Advanced"];

const inputClass =
  "w-full rounded-xl border bg-white px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100";

function validate(form: FormData): FormErrors {
  const errors: FormErrors = {};

  // today as "YYYY-MM-DD" so it can be compared with the date input
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const today = `${now.getFullYear()}-${month}-${day}`;

  if (form.fullName.trim() === "") {
    errors.fullName = "Please enter your name.";
  } else if (form.fullName.trim().length < 3) {
    errors.fullName = "Name must be at least 3 characters.";
  }

  if (form.email.trim() === "") {
    errors.email = "Please enter your email.";
  } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
    errors.email = "Please enter a valid email.";
  }

  if (form.date === "") {
    errors.date = "Please pick a date.";
  } else if (form.date < today) {
    errors.date = "The date cannot be in the past.";
  }

  if (form.timeSlot === "") errors.timeSlot = "Please pick a time slot.";
  if (form.topic === "") errors.topic = "Please pick a topic.";
  if (form.level === "") errors.level = "Please pick your level.";
  if (form.notes.length > 300) errors.notes = "Notes can be at most 300 characters.";

  return errors;
}

export default function InterviewForm() {
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // one change handler for every input, it uses the input's name
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: "" });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const newErrors = validate(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setSubmitted(true);
    }
  }

  function handleReset() {
    setForm(emptyForm);
    setErrors({});
    setSubmitted(false);
  }

  function borderClass(field: string) {
    return errors[field] ? "border-rose-300" : "border-slate-200";
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Booked
        </p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">Your mock interview is booked!</h2>
        <p className="mt-2 text-sm text-slate-600">Here is a summary of your booking.</p>

        <dl className="mt-6 grid gap-4 rounded-xl bg-white p-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Name</dt>
            <dd className="font-semibold text-slate-900">{form.fullName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="break-all font-semibold text-slate-900">{form.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Date</dt>
            <dd className="font-semibold text-slate-900">{form.date}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Time</dt>
            <dd className="font-semibold text-slate-900">{form.timeSlot}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Topic</dt>
            <dd className="font-semibold text-slate-900">{getTopicBySlug(form.topic)?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Level</dt>
            <dd className="font-semibold text-slate-900">{form.level}</dd>
          </div>
        </dl>

        <Button onClick={handleReset} className="mt-6">
          Book another
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <FormField label="Full name" htmlFor="fullName" error={errors.fullName}>
        <input
          id="fullName"
          name="fullName"
          type="text"
          value={form.fullName}
          onChange={handleChange}
          className={`${inputClass} ${borderClass("fullName")}`}
        />
      </FormField>

      <FormField label="Email" htmlFor="email" error={errors.email}>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          className={`${inputClass} ${borderClass("email")}`}
        />
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Date" htmlFor="date" error={errors.date}>
          <input
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            className={`${inputClass} ${borderClass("date")}`}
          />
        </FormField>

        <FormField label="Time slot" htmlFor="timeSlot" error={errors.timeSlot}>
          <select
            id="timeSlot"
            name="timeSlot"
            value={form.timeSlot}
            onChange={handleChange}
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

      <FormField label="Topic" htmlFor="topic" error={errors.topic}>
        <select
          id="topic"
          name="topic"
          value={form.topic}
          onChange={handleChange}
          className={`${inputClass} ${borderClass("topic")}`}
        >
          <option value="">Select a topic</option>
          {topics.map((topic) => (
            <option key={topic.slug} value={topic.slug}>
              {topic.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Your level" htmlFor="level-Beginner" error={errors.level}>
        <div className="flex flex-wrap gap-3">
          {levels.map((level) => (
            <label
              key={level}
              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${
                form.level === level
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : borderClass("level")
              }`}
            >
              <input
                id={`level-${level}`}
                type="radio"
                name="level"
                value={level}
                checked={form.level === level}
                onChange={handleChange}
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
        error={errors.notes}
        hint={`${form.notes.length}/300`}
      >
        <textarea
          id="notes"
          name="notes"
          rows={4}
          value={form.notes}
          onChange={handleChange}
          placeholder="Anything you want the interviewer to focus on?"
          className={`${inputClass} ${borderClass("notes")}`}
        />
      </FormField>

      <Button type="submit" className="w-full sm:w-auto">
        Book interview
      </Button>
    </form>
  );
}
