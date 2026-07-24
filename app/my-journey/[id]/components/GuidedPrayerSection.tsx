"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { SessionContent } from "../../mockData";
import { Toast } from "@/components/ui/toast";

type Props = {
  id: string;
  sessionId: Id<"sessions">;
  dayNumber: number;
  scrollToSection: (index: number) => void;
  isActive: boolean;
  content: SessionContent["guidedPrayer"];
};

export default function GuidedPrayerSection({
  id,
  sessionId,
  dayNumber,
  scrollToSection,
  isActive,
  content,
}: Props) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const completeSession = useMutation(api.paths.completeSession);
  const [isCompleting, setIsCompleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const navigationRef = useRef<string | null>(null);

  const handleComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    try {
      const result = await completeSession({ sessionId });
      // Determine navigation target
      navigationRef.current = result.pathComplete
        ? `/my-journey/${id}/feedback`
        : `/my-journey/${id}`;
      // Show toast before navigating
      setToastMessage(`Day ${dayNumber} Completed`);
    } catch (error) {
      console.error("Failed to complete session:", error);
      setIsCompleting(false);
    }
  };

  const handleToastDismiss = () => {
    setToastMessage(null);
    // Navigate to the stored target after toast disappears
    if (navigationRef.current) {
      router.push(navigationRef.current);
    }
  };

  // Reset scroll when this section becomes active
  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  }, [isActive]);

  return (
    <section
      ref={sectionRef}
      className="min-w-full snap-start h-full flex flex-col overflow-hidden"
    >
      {/* Toast notification */}
      <Toast
        message={toastMessage ?? ""}
        visible={!!toastMessage}
        onDismiss={handleToastDismiss}
      />

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-[20px] pt-[24px] pb-[100px] hide-scrollbar">
        {/* Back button */}
        <div className="mb-[24px]">
          <Link
            href={`/my-journey/${id}`}
            className="w-[30px] h-[30px] flex items-center justify-center bg-surface rounded-[16px] cursor-pointer"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 12H4M4 12L10 6M4 12L10 18"
                stroke="#335E78"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Section label */}
        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt="Guided Prayer"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            GUIDED PRAYER
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[24px]"
          style={{ color: "#184159" }}
        >
          {content.title}
        </h1>

        {/* Prayer content box */}
        <div
          className="rounded-[4px] border-l-[3px] px-[10px] py-[16px] overflow-hidden"
          style={{
            borderLeftColor: "#335E78",
            backgroundColor: "rgba(51, 94, 120, 0.1)",
          }}
        >
          <div className="flex items-center gap-[4px] mb-[8px]">
            <Image
              src="/icons/mdi_stars.svg"
              alt="Guided Prayer"
              width={25}
              height={25}
              priority
            />
            <span
              className="font-sans text-[11px] font-medium italic leading-[15px]"
              style={{ color: "#335E78" }}
            >
              Guided Prayer
            </span>
          </div>
          <p
            className="font-sans text-[12px] font-normal leading-[16px]"
            style={{ color: "#535353" }}
          >
            {content.prayerText}
          </p>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="px-[20px] py-[23px] bg-background border-t border-slate-100 flex flex-col gap-[20px]">
        {/* Navigation row: left arrow + dots */}
        <div className="flex items-center justify-between">
          {/* Left Arrow */}
          <button
            onClick={() => scrollToSection(3)}
            className="w-[30px] h-[30px] flex items-center justify-center bg-surface rounded-[16px] cursor-pointer"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 12H4M4 12L10 6M4 12L10 18"
                stroke="#335E78"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Dots — 5 dots, 5th active */}
          <div className="flex items-center gap-[6px]">
            <button
              onClick={() => scrollToSection(0)}
              aria-label="Go to Today's Journey"
            >
              <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
            </button>
            <button
              onClick={() => scrollToSection(1)}
              aria-label="Go to Context"
            >
              <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
            </button>
            <button
              onClick={() => scrollToSection(2)}
              aria-label="Go to Insight"
            >
              <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
            </button>
            <button
              onClick={() => scrollToSection(3)}
              aria-label="Go to Personal Application"
            >
              <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
            </button>
            <div className="w-[10px] h-[10px] rounded-full bg-[#335E78]" />
          </div>

          {/* Spacer to balance the left arrow */}
          <div className="w-[30px]" />
        </div>

        {/* Complete Session button */}
        <button
          onClick={handleComplete}
          disabled={isCompleting}
          className="w-full h-[42px] rounded-[8px] flex items-center justify-center disabled:opacity-50"
          style={{ backgroundColor: "#335E78" }}
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            {isCompleting ? "Completing..." : "Complete Session"}
          </span>
        </button>
      </div>
    </section>
  );
}
