import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sublabel?: string;
}

export default function MetricCard({
  icon: Icon,
  label,
  value,
  sublabel,
}: MetricCardProps) {
  return (
    <section className="rounded-2xl border border-[#E5E9EC] bg-white p-5 shadow-[0_8px_24px_rgba(51,94,120,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F6FF] text-[#335E78]">
          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
        </div>
        {sublabel ? (
          <span className="text-right text-xs font-medium text-[#8A959C]">
            {sublabel}
          </span>
        ) : null}
      </div>
      <p className="mt-5 text-2xl font-semibold tracking-tight text-[#263D4A]">
        {value}
      </p>
      <p className="mt-1 text-sm text-[#6C7780]">{label}</p>
    </section>
  );
}
