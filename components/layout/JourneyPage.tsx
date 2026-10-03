import type { ReactNode } from "react";

interface JourneyPageProps {
  children: ReactNode;
  className?: string;
}

/** Shared full-height frame for the journey flow. */
export default function JourneyPage({ children, className = "" }: JourneyPageProps) {
  return (
    <div className={`flex min-h-screen flex-col bg-background ${className}`}>
      {children}
    </div>
  );
}
