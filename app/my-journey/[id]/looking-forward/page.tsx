"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";
import JourneyPage from "@/components/layout/JourneyPage";

export default function LookingForwardPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);

  const themes = [
    "Loss & Grief",
    "Identity & Worth",
    "Pressure & Endurance",
    "Relationships & Community",
  ];

  const toggleTheme = (theme: string) => {
    setSelectedThemes((prev) =>
      prev.includes(theme) ? prev.filter((t) => t !== theme) : [...prev, theme]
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
        <div className="flex items-center gap-1 mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt=""
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-xs font-semibold leading-tight tracking-[0.5px] uppercase"
            style={{ color: "var(--color-primary-muted)" }}
          >
            LOOKING FORWARD
          </span>
        </div>

        {/* Title */}
        <h1 className="font-sans text-display font-semibold text-primary-ink leading-[32px] mb-journey-section">
          What themes would you like to explore next!
        </h1>

        <p className="font-sans text-base font-normal text-text-body leading-normal mb-[16px]">
          Please select as many as you would like
        </p>

        {/* Options */}
        <div className="flex flex-col gap-5 mb-[40px]">
          {themes.map((theme) => {
            const isSelected = selectedThemes.includes(theme);
            return (
              <button
                key={theme}
                onClick={() => toggleTheme(theme)}
                className="w-full bg-white border border-neutral rounded-xs px-6 py-[14px] flex items-center justify-between"
              >
                <span
                  className="font-sans text-base font-normal text-left"
                  style={{ color: "var(--color-primary-ink)" }}
                >
                  {theme}
                </span>
                <div className="w-[18px] h-[18px] shrink-0 relative">
                  {isSelected ? (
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
            );
          })}
        </div>

        {/* Submit Button */}
        <button
          onClick={() => {
            console.log("Submitted themes:", selectedThemes);
            router.push(`/my-journey/${id}/support`);
          }}
          className="w-full h-[48px] rounded-md bg-primary flex items-center justify-center mb-[40px]"
        >
          <span className="font-sans text-base font-medium text-white">
            Submit
          </span>
        </button>
      </div>
    </JourneyPage>
  );
}
