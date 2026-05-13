"use client";


import { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";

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
      <div className="flex flex-col gap-[8px]">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onSelect(opt)}
            className="w-full bg-white border border-[#B3B3B3] rounded-[4px] px-[16px] py-[14px] flex items-center justify-between"
          >
            <span
              className="font-sans text-[14px] font-normal text-left"
              style={{ color: "#184159" }}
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
    <div className="flex flex-col min-h-screen bg-background pb-[100px]">
      <div className="px-[21px] pt-[24px]">
        {/* Back Button */}
        <button onClick={() => router.back()} className="mb-[24px]">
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

        {/* Header Tags */}
        <div className="flex items-center gap-[8px] mb-[16px]">
          <span className="bg-[#335E78] text-white text-[10px] font-bold uppercase tracking-[0.5px] px-[8px] py-[4px] rounded-[16px]">
            JOURNEY COMPLETE
          </span>
          <span className="text-[10px] font-bold uppercase text-[#184159]">
            DAY 7/7
          </span>
        </div>

        {/* Title */}
        <h1 className="font-sans text-[24px] font-semibold text-[#184159] leading-[32px] mb-[8px]">
          You&apos;ve completed your first journey.
        </h1>

        {/* Subtitle */}
        <p className="font-sans text-[14px] font-normal text-[#535353] leading-[18px] mb-[32px]">
          We&apos;d love to hear from you. This takes under two minutes.
        </p>

        {/* Question 1 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-[15px] font-semibold text-[#184159] leading-[20px] mb-[12px]">
            After 7 days, which of these feels most true for you?
          </h2>
          {renderOptions(q1Options, q1, setQ1)}
        </div>

        {/* Question 2 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-[15px] font-semibold text-[#184159] leading-[20px] mb-[12px]">
            How does Lampstand compare with other ways you&apos;ve engaged with
            scripture?
          </h2>
          {renderOptions(q2Options, q2, setQ2)}
        </div>

        {/* Question 3 */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-[15px] font-semibold text-[#184159] leading-[20px] mb-[12px]">
            What would you like to do next?
          </h2>
          {renderOptions(q3Options, q3, setQ3)}
        </div>

        {/* Question 4 (Textarea) */}
        <div className="mb-[32px]">
          <h2 className="font-sans text-[15px] font-semibold text-[#184159] leading-[20px] mb-[12px]">
            Is there anything you&apos;d like to share about your experience —
            what helped, what didn&apos;t, or what you&apos;re still carrying?
          </h2>
          <textarea
            value={thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            className="w-full h-[113px] rounded-[4px] bg-white border border-slate-200 px-[14px] py-[15px] font-sans text-[12px] font-normal leading-[18px] text-[#184159] resize-none outline-none"
            placeholder="Share my thoughts..."
          />
        </div>

        {/* Submit Button (Optional step to proceed) */}
        <button
          onClick={() => {
            console.log("Submit Feedback", { q1, q2, q3, thoughts });
            router.push(`/my-journey/${params?.id}/looking-forward`);
          }}
          className="w-full h-[48px] rounded-[8px] bg-[#335E78] flex items-center justify-center mb-[40px]"
        >
          <span className="font-sans text-[14px] font-medium text-white">
            Finish
          </span>
        </button>
      </div>
    </div>
  );
}