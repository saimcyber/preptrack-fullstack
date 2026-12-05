interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  accent?: "brand" | "emerald" | "amber" | "rose";
}

const accentStyles = {
  brand: "text-brand-600",
  emerald: "text-emerald-600",
  amber: "text-amber-600",
  rose: "text-rose-600",
};

export default function StatCard({ label, value, hint, accent = "brand" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold tracking-tight ${accentStyles[accent]}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}
