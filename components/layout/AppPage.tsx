import type { ReactNode } from "react";

interface AppPageProps {
  children: ReactNode;
  className?: string;
  backgroundClassName?: string;
}

/** Shared mobile-first page frame. Route content controls its own spacing. */
export default function AppPage({
  children,
  className = "",
  backgroundClassName = "bg-page",
}: AppPageProps) {
  return (
    <div
      className={`relative mx-auto min-h-screen w-full max-w-app overflow-x-hidden font-sans text-slate-800 ${backgroundClassName} ${className}`}
    >
      {children}
    </div>
  );
}
