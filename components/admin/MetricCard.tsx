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
    <section className="rounded-2xl border border-border-admin bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
          <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
        </div>
        {sublabel ? (
          <span className="text-right text-xs font-medium text-text-admin-muted">
            {sublabel}
          </span>
        ) : null}
      </div>
      <p className="mt-5 text-2xl font-semibold tracking-tight text-text-admin-heading">
        {value}
      </p>
      <p className="mt-1 text-sm text-text-admin-body">{label}</p>
    </section>
  );
}
