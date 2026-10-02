"use client";


import { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import JourneyPage from "@/components/layout/JourneyPage";

export default function CompletedJourneyPage() {
  const router = useRouter();
  const params = useParams();
  const [q1, setQ1] = useState<string | null>(null);
  const [q2, setQ2] = useState<string | null>(null);
  const [q3, setQ3] = useState<string | null>(null);
  const [thoughts, setThoughts] = useState("");

  const q1Options = [
    "I'm more grounded",
    "Much deeper than anything I've used before",
    "I understand God more",
    "I'm not sure",
    "I don't notice a difference",
  ];

  const q2Options = [
    "Much deeper than anything I've used before",
    "Similar to other things I've tried",
    "Not quite what I expected",
    "This is relatively new for me",
  ];

  const q3Options = [
    "Start another formation path",
    "I need a break — I'll come back",
    "I'm not sure yet",
  ];

  // Helper to render radio buttons
  const renderOptions = (
    options: string[],
    selectedValue: string | null,
    onSelect: (val: string) => void
  ) => {
    return (
      <div className="flex flex-col gap-3">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onSelect(opt)}
            className="w-full bg-white border border-neutral rounded-xs px-6 py-[14px] flex items-center justify-between"
          >
            <span
              className="font-sans text-base font-normal text-left"
              style={{ color: "var(--color-primary-ink)" }}
            >
              {opt}
            </span>
            <div className="w-[18px] h-[18px] shrink-0 relative">
              {selectedValue === opt ? (
                <Image
                  src="/icons/images/mdi_tick-circle.svg"
                  alt="selected"
                  fill
                  className="object-contain"
                />
              ) : (
                <Image
                  src="/icons/images/fluent_radio-button-16-regular.svg"
                  alt="unselected"
                  fill
                  className="object-contain"
                />
              )}
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <JourneyPage className="pb-journey-footer">
      <div className="px-9 pt-journey-section">
        {/* Back Button */}
        <button onClick={() => router.back()} className="mb-journey-section">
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

        {/* Header Tags */}
        <div className="flex items-center gap-3 mb-[16px]">
          <span className="bg-primary text-white text-2xs font-bold uppercase tracking-[0.5px] px-[8px] py-[4px] rounded-card">
            JOURNEY COMPLETE
          </span>
          <span className="text-2xs font-bold uppercase text-primary-ink">
            DAY 7/7
          </span>
        </div>

        {/* Title */}
        <h1 className="font-sans text-display font-semibold text-primary-ink leading-[32px] mb-[8px]">
          You&apos;ve completed your first journey.
        </h1>

        {/* Subtitle */}
        <p className="font-sans text-base font-normal text-text-body leading-normal mb-[32px]">
          We&apos;d love to hear from you. This takes under two minutes.
        </p>

        {/* Question 1 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-compact font-semibold text-primary-ink leading-[20px] mb-[12px]">
            After 7 days, which of these feels most true for you?
          </h2>
          {renderOptions(q1Options, q1, setQ1)}
        </div>

        {/* Question 2 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-compact font-semibold text-primary-ink leading-[20px] mb-[12px]">
            How does Lampstand compare with other ways you&apos;ve engaged with
            scripture?
          </h2>
          {renderOptions(q2Options, q2, setQ2)}
        </div>

        {/* Question 3 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-compact font-semibold text-primary-ink leading-[20px] mb-[12px]">
            What would you like to do next?
          </h2>
          {renderOptions(q3Options, q3, setQ3)}
        </div>

        {/* Question 4 (Textarea) */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-compact font-semibold text-primary-ink leading-[20px] mb-[12px]">
            Is there anything you&apos;d like to share about your experience —
            what helped, what didn&apos;t, or what you&apos;re still carrying?
          </h2>
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            className="w-full h-[113px] rounded-xs bg-white border border-slate-200 px-[14px] py-[15px] font-sans text-sm font-normal leading-normal text-primary-ink resize-none outline-none"
            placeholder="Share my thoughts..."
          />
        </div>

        {/* Submit Button (Optional step to proceed) */}
        <button
          onClick={() => {
            console.log("Submit Feedback", { q1, q2, q3, thoughts });
            router.push(`/my-journey/${params?.id}/looking-forward`);
          }}
          className="w-full h-[48px] rounded-md bg-primary flex items-center justify-center mb-[40px]"
        >
          <span className="font-sans text-base font-medium text-white">
            Finish
          </span>
        </button>
      </div>
    </JourneyPage>
  );
}
