import type { ReactNode } from "react";

interface ChartCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export default function ChartCard({
  title,
  description,
  children,
  className = "",
}: ChartCardProps) {
  return (
    <section
      className={`rounded-2xl border border-border-admin bg-surface p-5 shadow-card ${className}`}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-primary">{title}</h2>
        {description ? (
          <p className="mt-1 text-xs text-text-admin-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
