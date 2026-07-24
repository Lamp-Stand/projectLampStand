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
      <div className="flex-1 overflow-y-auto px-[21px] pt-[24px] pb-[100px] hide-scrollbar">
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

        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt={content.title}
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
            style={{ color: "#7BA1B6" }}
          >
            TODAY&apos;S JOURNEY
          </span>
        </div>

        <h1 className="font-sans text-[24px] font-semibold leading-[33px] text-text-heading mb-[12px]">
          {content.title}
        </h1>

        <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body mb-[24px]">
          {content.description}
        </p>

        <div
          className="rounded-[6px] border-l-[4px] px-[16px] py-[15px] mb-[24px]"
          style={{
            borderLeftColor: "#7BA1B6",
            backgroundColor: "#F3F7FA",
          }}
        >
          <p className="font-sans text-[11px] font-semibold leading-[15px] tracking-[0.5px] uppercase text-text-heading mb-[9px]">
            CORE SCRIPTURE
          </p>
          <p className="font-sans text-[12px] font-regular leading-[18px] text-text-body mb-[6px]">
            {content.scriptureText}
          </p>
          <p className="font-sans text-[12px] font-semibold leading-[15px] text-primary">
            {content.scriptureReference}
          </p>
        </div>

        <div className="flex flex-col gap-[24px]">
          {content.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="font-sans text-[14px] font-regular leading-[22px] text-text-body">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* Fixed Footer Navigation */}
      <div className="px-[21px] py-[25px] bg-background border-t border-slate-100 flex items-center justify-center relative">
        {/* Dots Centered — 5 dots, 1st active */}
        <div className="flex items-center gap-[6px]">
          <div className="w-[10px] h-[10px] rounded-full bg-[#335E78]" />
          <button onClick={() => scrollToSection(1)} aria-label="Go to Context">
            <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
          </button>
          <button onClick={() => scrollToSection(2)} aria-label="Go to Insight">
            <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
          </button>
          <button onClick={() => scrollToSection(3)} aria-label="Go to Personal Application">
            <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
          </button>
          <button onClick={() => scrollToSection(4)} aria-label="Go to Guided Prayer">
            <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
          </button>
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scrollToSection(1)}
          className="absolute right-[21px] w-[30px] h-[30px] flex items-center justify-center cursor-pointer"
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
              stroke="#335E78"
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
