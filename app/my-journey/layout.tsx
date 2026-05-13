"use client";

import BottomNav from "@/components/shared/BottomNav";
import { usePathname } from "next/navigation";

export default function MyJourneyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideBottomNav = pathname?.endsWith("/session") || pathname?.endsWith("/feedback");

  return (
    <div className="w-full max-w-[768px] mx-auto">
      {children}
      {!hideBottomNav && <BottomNav activeTab="journey" />}
    </div>
  );
}
