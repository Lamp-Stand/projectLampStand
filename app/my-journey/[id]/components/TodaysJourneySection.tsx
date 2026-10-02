import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { SessionContent } from "../../mockData";

type Props = {
  id: string;
  scrollToSection: (index: number) => void;
  isActive: boolean;
  content: SessionContent["todaysJourney"];
};

export default function TodaysJourneySection({
  id,
  scrollToSection,
  isActive,
  content,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);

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
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-9 pt-journey-section pb-journey-footer hide-scrollbar">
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

        <div className="w-full mb-[18px]">
          <Image
            src={content.thumbnailSrc}
            alt={content.title}
            width={333}
            height={166}
            className="w-full h-auto rounded-[10px]"
            priority
          />
        </div>

        <div className="flex items-center gap-1 mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt={content.title}
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-xs font-semibold leading-tight tracking-[0.5px] uppercase"
            style={{ color: "var(--color-primary-context)" }}
          >
            TODAY&apos;S JOURNEY
          </span>
        </div>

        <h1 className="font-sans text-display font-semibold leading-[33px] text-text-heading mb-[12px]">
          {content.title}
        </h1>

        <p
          className="font-sans text-base font-regular text-text-body mb-journey-section text-justify"
          style={{ lineHeight: "28px" }}
        >
          {content.description}
        </p>

        <div
          className="rounded-[6px] border-l-[4px] px-6 py-[15px] mb-journey-section"
          style={{
            borderLeftColor: "var(--color-primary-context)",
            backgroundColor: "var(--color-surface-scripture)",
          }}
        >
          <p className="font-sans text-xs font-semibold leading-compact tracking-[0.5px] uppercase text-text-heading mb-[9px]">
            CORE SCRIPTURE
          </p>
          <p className="font-sans text-sm font-regular leading-normal text-text-body mb-[6px]">
            {content.scriptureText}
          </p>
          <p className="font-sans text-sm font-semibold leading-compact text-primary">
            {content.scriptureReference}
          </p>
        </div>

        <div className="flex flex-col gap-[24px]">
          {content.paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className="font-sans text-base font-regular text-text-body text-justify"
              style={{ lineHeight: "28px" }}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* Fixed Footer Navigation */}
      <div className="px-9 py-[25px] bg-background border-t border-slate-100 flex items-center justify-center relative">
        {/* Dots Centered — 5 dots, 1st active */}
        <div className="flex items-center gap-1h">
          <div className="w-4 h-4 rounded-full bg-primary" />
          <button onClick={() => scrollToSection(1)} aria-label="Go to Context">
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
          <button onClick={() => scrollToSection(2)} aria-label="Go to Insight">
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
          <button
            onClick={() => scrollToSection(3)}
            aria-label="Go to Personal Application"
          >
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
          <button
            onClick={() => scrollToSection(4)}
            aria-label="Go to Guided Prayer"
          >
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scrollToSection(1)}
          className="absolute right-[21px] w-journey-control h-journey-control flex items-center justify-center cursor-pointer"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M5 12H19M19 12L12 5M19 12L12 19"
              stroke="var(--color-primary)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
