import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/Button";
import SectionHeading from "@/components/SectionHeading";
import StatCard from "@/components/StatCard";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "About",
  description: "Why we built PrepTrack, how it works and who is on the team.",
};

interface Step {
  number: string;
  title: string;
  text: string;
}

interface TeamMember {
  name: string;
  role: string;
  work: string;
  avatar: string;
}

const steps: Step[] = [
  {
    number: "01",
    title: "Pick a topic",
    text: "Start with a topic you feel weak in, or filter by difficulty to warm up.",
  },
  {
    number: "02",
    title: "Solve the problem",
    text: "Read the statement and examples. Open the hints one by one only when you are stuck.",
  },
  {
    number: "03",
    title: "Mark it solved",
    text: "Tick it off and the progress page updates your stats by topic and difficulty.",
  },
  {
    number: "04",
    title: "Do a mock interview",
    text: "When you feel ready, book a mock interview and practise thinking out loud.",
  },
];

const team: TeamMember[] = [
  {
    name: "Saim Zaib",
    role: "Database, Auth & Proxy",
    work: "Prisma schema and seed, login and register, Auth.js setup, proxy.ts and the public pages.",
    avatar: "/team/saim.svg",
  },
  {
    name: "Abdullah Sajid",
    role: "Problems API & Admin",
    work: "Problems API endpoints and the admin area for managing problems and bookings.",
    avatar: "/team/abdullah.svg",
  },
  {
    name: "Muhammad Amish",
    role: "Dashboard & Bookings",
    work: "Saved progress, the user dashboard, mock interview bookings and the interviewer area.",
    avatar: "/team/amish.svg",
  },
];

export default async function AboutPage() {
  const problemCount = await prisma.problem.count();
  const topicCount = await prisma.topic.count();

  return (
    <>
      <section className="bg-grid border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-brand-600">
            About PrepTrack
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            A simple place to plan and track your interview practice.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Most students prepare for coding interviews by jumping between random problems and
            forgetting what they already solved. PrepTrack keeps a focused list of classic problems,
            sorted by topic and difficulty, so you always know what to do next.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Problems" value={problemCount} hint="With examples and hints" />
          <StatCard label="Topics" value={topicCount} hint="From arrays to DP" accent="emerald" />
          <StatCard label="Cost" value="Free" hint="Made for students" accent="amber" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Four steps to a better prep routine"
        />
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <li key={step.number} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="font-mono text-sm font-bold text-brand-600">{step.number}</span>
              <h3 className="mt-3 font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-500">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="The team"
          title="Built by three students"
          subtitle="CS4032 Web Programming, Assignment 3 — Topic 28: Coding Interview Prep Tracker."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {team.map((member) => (
            <div
              key={member.name}
              className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm"
            >
              <Image src={member.avatar} alt={member.name} width={80} height={80} />
              <h3 className="mt-4 text-lg font-semibold text-slate-900">{member.name}</h3>
              <p className="font-mono text-xs font-medium text-brand-600">{member.role}</p>
              <p className="mt-3 text-sm text-slate-500">{member.work}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-4 text-center sm:px-6">
        <Button href="/problems">Start practising</Button>
      </section>
    </>
  );
}
