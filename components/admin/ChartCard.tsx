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
      className={`rounded-2xl border border-[#E5E9EC] bg-white p-5 shadow-[0_8px_24px_rgba(51,94,120,0.05)] ${className}`}
    >
      <div className="mb-5">
        <h2 className="text-base font-semibold text-[#335E78]">{title}</h2>
        {description ? (
          <p className="mt-1 text-xs text-[#8A959C]">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
