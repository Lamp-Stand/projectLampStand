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
            alt="Personal Application"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            PERSONAL APPLICATION
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[24px]"
          style={{ color: "#184159" }}
        >
          {content.title}
        </h1>

        {/* Questions with text inputs */}
        <div className="flex flex-col gap-[20px]">
          {content.questions.map((question, idx) => (
            <div key={idx} className="flex flex-col gap-[8px]">
              <div className="flex flex-col gap-[12px]">
                <p
                  className="font-sans text-[12px] font-semibold leading-[18px]"
                  style={{ color: "#184159" }}
                >
                  {question}
                </p>
                <div
                  className="bg-white rounded-[8px] overflow-hidden"
                  style={{ border: "0.5px solid rgba(51, 94, 120, 0.3)" }}
                >
                  <textarea
                    className="w-full h-[63px] px-[14px] py-[14px] font-sans text-[12px] font-normal leading-[18px] resize-none outline-none"
                    style={{ color: "rgba(179, 179, 179, 0.73)" }}
                    placeholder="Your thoughts.."
                  />
                </div>
              </div>
              <p
                className="font-sans text-[12px] italic font-normal leading-[18px]"
                style={{ color: "#828282" }}
              >
                Write your thoughts (optional)
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Fixed Footer */}
      <div className="px-[20px] py-[23px] bg-background border-t border-slate-100 flex flex-col gap-[20px]">
        {/* Navigation row: left arrow + dots */}
        <div className="flex items-center justify-between">
          {/* Left Arrow */}
          <button
            onClick={() => scrollToSection(2)}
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

          {/* Dots — 5 dots, 4th active */}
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
            <div className="w-[10px] h-[10px] rounded-full bg-[#335E78]" />
            <button
              onClick={() => scrollToSection(4)}
              aria-label="Go to Guided Prayer"
            >
              <div className="w-[10px] h-[10px] rounded-full bg-[#B3B3B3]" />
            </button>
          </div>

          {/* Spacer to balance the left arrow */}
          <button
            onClick={() => scrollToSection(4)}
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
                d="M5 12H19M19 12L12 5M19 12L12 19"
                stroke="#335E78"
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
          className="w-full h-[42px] rounded-[8px] bg-primary flex items-center justify-center"
          style={{ backgroundColor: "#335E78" }}
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            Continue to Prayer
          </span>
        </button>
      </div>
    </section>
  );
}
