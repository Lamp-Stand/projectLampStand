"use client";

import BottomNav from "@/components/BottomNav";

export default function MyJourneyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[768px] mx-auto">
      {children}
      <BottomNav activeTab="journey" />
    </div>
  );
}
