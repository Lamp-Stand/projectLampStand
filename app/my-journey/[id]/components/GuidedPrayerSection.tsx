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
      <div className="flex-1 overflow-y-auto px-8 pt-journey-section pb-journey-footer hide-scrollbar">
        {/* Back button */}
        <div className="mb-journey-section">
          <Link
            href={`/my-journey/${id}`}
            className="w-journey-control h-journey-control flex items-center justify-center bg-surface rounded-card cursor-pointer"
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
                stroke="var(--color-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Section label */}
        <div className="flex items-center gap-1 mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt="Guided Prayer"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-xs font-semibold leading-tight uppercase"
            style={{ color: "var(--color-primary-muted)" }}
          >
            GUIDED PRAYER
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-lg font-semibold leading-[26px] mb-journey-section"
          style={{ color: "var(--color-primary-ink)" }}
        >
          {content.title}
        </h1>

        {/* Prayer content box */}
        <div
          className="rounded-xs border-l-[3px] px-[10px] py-[16px] overflow-hidden"
          style={{
            borderLeftColor: "var(--color-primary)",
            backgroundColor: "var(--color-primary-subtle)",
          }}
        >
          <div className="flex items-center gap-1 mb-[8px]">
            <Image
              src="/icons/mdi_stars.svg"
              alt="Guided Prayer"
              width={25}
              height={25}
              priority
            />
            <span
              className="font-sans text-xs font-medium italic leading-compact"
              style={{ color: "var(--color-primary)" }}
            >
              Guided Prayer
            </span>
          </div>
          <p
            className="font-sans text-base font-regular text-justify "
            style={{ color: "var(--color-text-body)", lineHeight: "32px" }}
          >
            {content.prayerText}
          </p>
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="px-8 py-[23px] bg-background border-t border-slate-100 flex flex-col gap-[20px]">
        {/* Navigation row: left arrow + dots */}
        <div className="flex items-center justify-between">
          {/* Left Arrow */}
          <button
            onClick={() => scrollToSection(3)}
            className="w-journey-control h-journey-control flex items-center justify-center bg-surface rounded-card cursor-pointer"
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
                stroke="var(--color-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Dots — 5 dots, 5th active */}
          <div className="flex items-center gap-1h">
            <button
              onClick={() => scrollToSection(0)}
              aria-label="Go to Today's Journey"
            >
              <div className="w-4 h-4 rounded-full bg-neutral" />
            </button>
            <button
              onClick={() => scrollToSection(1)}
              aria-label="Go to Context"
            >
              <div className="w-4 h-4 rounded-full bg-neutral" />
            </button>
            <button
              onClick={() => scrollToSection(2)}
              aria-label="Go to Insight"
            >
              <div className="w-4 h-4 rounded-full bg-neutral" />
            </button>
            <button
              onClick={() => scrollToSection(3)}
              aria-label="Go to Personal Application"
            >
              <div className="w-4 h-4 rounded-full bg-neutral" />
            </button>
            <div className="w-4 h-4 rounded-full bg-primary" />
          </div>

          {/* Spacer to balance the left arrow */}
          <div className="w-journey-control" />
        </div>

        {/* Complete Session button */}
        <button
          onClick={handleComplete}
          disabled={isCompleting}
          className="w-full h-journey-button rounded-md flex items-center justify-center disabled:opacity-50"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <span className="font-sans text-base font-medium leading-loose text-white">
            {isCompleting ? "Completing..." : "Complete Session"}
          </span>
        </button>
      </div>
    </section>
  );
}
