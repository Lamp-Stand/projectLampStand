"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

type FeedbackOption = "didnt-connect" | "it-was-helpful" | "landed-deeply" | null;

export default function FeedbackPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [selected, setSelected] = useState<FeedbackOption>(null);

  const options: {
    id: FeedbackOption;
    icon: string;
    label: string;
    sublabel: string;
  }[] = [
    {
      id: "didnt-connect",
      icon: "/icons/images/mynaui_sad-solid.svg",
      label: "Didn't connect",
      sublabel: "It wasn't what I needed today",
    },
    {
      id: "it-was-helpful",
      icon: "/icons/images/boxicons_happy-filled.svg",
      label: "It was helpful",
      sublabel: "It provided some quiet clarity",
    },
    {
      id: "landed-deeply",
      icon: "/icons/images/mingcute_happy-fill.svg",
      label: "It landed deeply",
      sublabel: "Exactly what my soul needed",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="flex-1 px-[21px] pt-[24px] pb-[20px] flex flex-col">

        {/* Back button */}
        <div className="mb-[30px]">
          <button
            onClick={() => router.back()}
            className="w-[30px] h-[30px] flex items-center justify-center bg-surface rounded-[16px]"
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
        </div>

        {/* HOW DID IT GO? label */}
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
            HOW DID IT GO?
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[42px]"
          style={{ color: "#184159" }}
        >
          How did today&apos;s session land for you?
        </h1>

        {/* Feedback options */}
        <div className="flex flex-col gap-[12px] mb-[32px]">
          {options.map((option) => {
            const isSelected = selected === option.id;
            return (
              <button
                key={option.id}
                onClick={() => setSelected(option.id)}
                className="bg-background border border-[#B3B3B3] flex h-[59px] items-center justify-between overflow-hidden px-[20px] py-[8px] rounded-[4px] w-full text-left"
                style={{ borderWidth: "0.5px" }}
              >
                <div className="flex gap-[10px] items-center">
                  <div className="relative shrink-0 w-[33px] h-[33px]">
                    <Image
                      src={option.icon}
                      alt={option.label}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex flex-col gap-[4px]">
                    <span
                      className="font-sans text-[14px] font-medium leading-normal"
                      style={{ color: "#335E78" }}
                    >
                      {option.label}
                    </span>
                    <span
                      className="font-sans text-[12px] font-normal leading-normal"
                      style={{ color: "#535353" }}
                    >
                      {option.sublabel}
                    </span>
                  </div>
                </div>

                {/* Radio indicator */}
                <div className="relative shrink-0 w-[24px] h-[24px]">
                  {isSelected ? (
                    <Image
                      src="/icons/images/mdi_tick-circle.svg"
                      alt="Selected"
                      fill
                      className="object-contain"
                    />
                  ) : (
                    <Image
                      src="/icons/images/fluent_radio-button-16-regular.svg"
                      alt="Unselected"
                      fill
                      className="object-contain"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {selected && (
          <>
            {/* Optional thoughts label */}
            <h2
              className="font-sans text-[14px] font-semibold leading-[18px] mb-[12px]"
              style={{ color: "#184159" }}
            >
              Is there anything else you want to tell us about today? (Optional)
            </h2>

            {/* Thoughts textarea */}
            <div className="mb-[40px]">
              <textarea
                className="w-full h-[113px] rounded-[8px] bg-surface px-[14px] py-[15px] font-sans text-[12px] font-normal leading-[18px] text-text-body resize-none outline-none"
                style={{ border: "0.5px solid rgba(51, 94, 120, 0.3)" }}
                placeholder="Your thoughts.."
              />
            </div>
          </>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Back to Home button */}
        <Link
          href={`/my-journey/${id}/completed`}
          className="w-full h-[42px] rounded-[8px] bg-primary flex items-center justify-center"
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            Continue to Completed
          </span>
        </Link>
      </div>
    </div>
  );
}
