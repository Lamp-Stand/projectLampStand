"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { SessionContent } from "../../mockData";

type Props = {
  id: string;
  scrollToSection: (index: number) => void;
  isActive: boolean;
  content: SessionContent["personalApplication"];
};

export default function PersonalApplicationSection({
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
            alt="Personal Application"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-xs font-semibold leading-tight uppercase"
            style={{ color: "var(--color-primary-muted)" }}
          >
            PERSONAL APPLICATION
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-lg font-semibold leading-[26px] mb-journey-section"
          style={{ color: "var(--color-primary-ink)" }}
        >
          {content.title}
        </h1>

        {/* Questions with text inputs */}
        <div className="flex flex-col gap-[20px]">
          {content.questions.map((question, idx) => (
            <div key={idx} className="flex flex-col gap-3">
              <div className="flex flex-col gap-5">
                <p
                  className="font-sans text-sm font-semibold leading-normal"
                  style={{ color: "var(--color-primary-ink)" }}
                >
                  {question}
                </p>
                <div
                  className="bg-white rounded-md overflow-hidden"
                  style={{ border: "0.5px solid var(--color-primary-outline)" }}
                >
                  <textarea
                    className="w-full h-[63px] px-[14px] py-[14px] font-sans text-sm font-normal leading-normal resize-none outline-none"
                    style={{ color: "var(--color-neutral-placeholder)" }}
                    placeholder="Your thoughts.."
                  />
                </div>
              </div>
              <p
                className="font-sans text-sm italic font-normal leading-normal"
                style={{ color: "var(--color-muted)" }}
              >
                Write your thoughts (optional)
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="px-8 py-[23px] bg-background border-t border-slate-100 flex flex-col gap-[20px]">
        {/* Navigation row: left arrow + dots */}
        <div className="flex items-center justify-between">
          {/* Left Arrow */}
          <button
            onClick={() => scrollToSection(2)}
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

          {/* Dots — 5 dots, 4th active */}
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
            <div className="w-4 h-4 rounded-full bg-primary" />
            <button
              onClick={() => scrollToSection(4)}
              aria-label="Go to Guided Prayer"
            >
              <div className="w-4 h-4 rounded-full bg-neutral" />
            </button>
          </div>

          {/* Spacer to balance the left arrow */}
          <button
            onClick={() => scrollToSection(4)}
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
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke="var(--color-primary)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {/* Continue to Prayer button */}
        <button
          onClick={() => scrollToSection(4)}
          className="w-full h-journey-button rounded-md bg-primary flex items-center justify-center"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          <span className="font-sans text-base font-medium leading-loose text-white">
            Continue to Prayer
          </span>
        </button>
      </div>
    </section>
  );
}
