import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { SessionContent } from "../../mockData";

type Props = {
  id: string;
  scrollToSection: (index: number) => void;
  isActive: boolean;
  content: SessionContent["insight"];
};
export default function InsightSection({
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

        <div className="flex items-center gap-1 mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt="Insight"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-xs font-semibold leading-tight tracking-[0.5px] uppercase"
            style={{ color: "var(--color-primary-muted)" }}
          >
            CHARACTER OF GOD INSIGHT
          </span>
        </div>

        <h1
          className="font-sans text-lg font-semibold leading-[26px] mb-[20px]"
          style={{ color: "var(--color-primary-ink)" }}
        >
          {content.title}
        </h1>

        <div
          className="rounded-xs border-l-[3px] px-[10px] py-[16px] mb-journey-section overflow-hidden"
          style={{
            borderLeftColor: "var(--color-primary)",
            backgroundColor: "var(--color-primary-subtle)",
          }}
        >
          <div className="flex items-center gap-1 mb-[8px]">
            <Image
              src="/icons/mdi_stars.svg"
              alt="Core Insight"
              width={25}
              height={25}
              priority
            />
            <span
              className="font-sans text-xs font-medium italic leading-compact"
              style={{ color: "var(--color-primary)" }}
            >
              Core Insight
            </span>
          </div>
          <h2
            className="font-sans text-lg font-semibold leading-[26px]"
            style={{ color: "var(--color-primary-ink)" }}
          >
            {content.coreInsight}
          </h2>
        </div>

        <div className="flex flex-col gap-[18px]">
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
        {/* Left Arrow */}
        <button
          onClick={() => scrollToSection(1)}
          className="absolute left-[21px] w-journey-control h-journey-control flex items-center justify-center cursor-pointer"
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

        {/* Dots Centered — 5 dots, 3rd active */}
        <div className="flex items-center gap-1h">
          <button
            onClick={() => scrollToSection(0)}
            aria-label="Go to Today's Journey"
          >
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
          <button onClick={() => scrollToSection(1)} aria-label="Go to Context">
            <div className="w-4 h-4 rounded-full bg-neutral" />
          </button>
          <div className="w-4 h-4 rounded-full bg-primary" />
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
          onClick={() => scrollToSection(3)}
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
