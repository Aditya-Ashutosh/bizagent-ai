import { LucideIcon } from "lucide-react";

export default function StatCard({
  label,
  value,
  icon: Icon,
  accent = "#4B3FC7",
  suffix,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: string;
  suffix?: string;
}) {
  return (
    <div className="bg-white rounded-xl2 border border-black/5 p-5 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium text-slate-450 uppercase tracking-wide">
          {label}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${accent}1A` }}
        >
          <Icon size={16} color={accent} />
        </div>
      </div>
      <p className="text-3xl font-display font-semibold text-ink">
        {value}
        {suffix && <span className="text-lg text-slate-450 ml-1">{suffix}</span>}
      </p>
    </div>
  );
}
