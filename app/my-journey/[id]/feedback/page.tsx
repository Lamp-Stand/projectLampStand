"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import JourneyPage from "@/components/layout/JourneyPage";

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
    <JourneyPage>
      <div className="flex-1 px-9 pt-journey-section pb-[20px] flex flex-col">

        {/* Back button */}
        <div className="mb-[30px]">
          <button
            onClick={() => router.back()}
            className="w-journey-control h-journey-control flex items-center justify-center bg-surface rounded-card"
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
        </div>

        {/* HOW DID IT GO? label */}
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
            HOW DID IT GO?
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-lg font-semibold leading-[26px] mb-[42px]"
          style={{ color: "var(--color-primary-ink)" }}
        >
          How did today&apos;s session land for you?
        </h1>

        {/* Feedback options */}
        <div className="flex flex-col gap-5 mb-[32px]">
          {options.map((option) => {
            const isSelected = selected === option.id;
            return (
              <button
                key={option.id}
                onClick={() => setSelected(option.id)}
                className="bg-background border border-neutral flex h-[59px] items-center justify-between overflow-hidden px-8 py-[8px] rounded-xs w-full text-left"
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
                  <div className="flex flex-col gap-1">
                    <span
                      className="font-sans text-base font-medium leading-normal"
                      style={{ color: "var(--color-primary)" }}
                    >
                      {option.label}
                    </span>
                    <span
                      className="font-sans text-sm font-normal leading-normal"
                      style={{ color: "var(--color-text-body)" }}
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
              className="font-sans text-base font-semibold leading-normal mb-[12px]"
              style={{ color: "var(--color-primary-ink)" }}
            >
              Is there anything else you want to tell us about today? (Optional)
            </h2>

            {/* Thoughts textarea */}
            <div className="mb-[40px]">
              <textarea
                className="w-full h-[113px] rounded-md bg-surface px-[14px] py-[15px] font-sans text-sm font-normal leading-normal text-text-body resize-none outline-none"
                style={{ border: "0.5px solid var(--color-primary-outline)" }}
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
          className="w-full h-journey-button rounded-md bg-primary flex items-center justify-center"
        >
          <span className="font-sans text-base font-medium leading-loose text-white">
            Continue to Completed
          </span>
        </Link>
      </div>
    </JourneyPage>
  );
}
