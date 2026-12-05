import Image from "next/image";
import Link from "next/link";
import { Topic } from "@/types";

interface TopicCardProps {
  topic: Topic;
  problemCount: number;
}

export default function TopicCard({ topic, problemCount }: TopicCardProps) {
  return (
    <Link
      href={`/problems?topic=${topic.slug}`}
      className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
    >
      <Image src={topic.icon} alt={`${topic.name} icon`} width={48} height={48} className="shrink-0" />
      <div>
        <h3 className="font-semibold text-slate-900 group-hover:text-brand-700">{topic.name}</h3>
        <p className="mt-1 text-sm text-slate-500">{topic.description}</p>
        <p className="mt-3 font-mono text-xs font-medium text-slate-400">
          {problemCount} problems →
        </p>
      </div>
    </Link>
  );
}
