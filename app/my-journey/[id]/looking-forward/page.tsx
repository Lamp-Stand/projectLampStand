"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";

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
        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt=""
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            LOOKING FORWARD
          </span>
        </div>

        {/* Title */}
        <h1 className="font-sans text-[24px] font-semibold text-[#184159] leading-[32px] mb-[24px]">
          What themes would you like to explore next!
        </h1>

        <p className="font-sans text-[14px] font-normal text-[#535353] leading-[18px] mb-[16px]">
          Please select as many as you would like
        </p>

        {/* Options */}
        <div className="flex flex-col gap-[12px] mb-[40px]">
          {themes.map((theme) => {
            const isSelected = selectedThemes.includes(theme);
            return (
              <button
                key={theme}
                onClick={() => toggleTheme(theme)}
                className="w-full bg-white border border-[#B3B3B3] rounded-[4px] px-[16px] py-[14px] flex items-center justify-between"
              >
                <span
                  className="font-sans text-[14px] font-normal text-left"
                  style={{ color: "#184159" }}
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
          className="w-full h-[48px] rounded-[8px] bg-[#335E78] flex items-center justify-center mb-[40px]"
        >
          <span className="font-sans text-[14px] font-medium text-white">
            Submit
          </span>
        </button>
      </div>
    </div>
  );
}
