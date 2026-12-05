interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  color?: "brand" | "emerald" | "amber" | "rose";
}

const barColors = {
  brand: "bg-brand-600",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

export default function ProgressBar({ label, value, max, color = "brand" }: ProgressBarProps) {
  // avoid dividing by zero when there is nothing to solve
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono text-xs text-slate-500">
          {value}/{max} · {percent}%
        </span>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${barColors[color]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
