"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ReflectionPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Content area */}
      <div className="flex-1 px-[21px] pt-[24px] pb-[20px]">
        {/* Back button */}
        <div className="mb-[24px]">
          <Link
            href={`/my-journey/${id}/insight`}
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
          </Link>
        </div>

        {/* PERSONAL REFLECTION label */}
        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt="Reflection"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            PERSONAL REFLECTION
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[24px]"
          style={{ color: "#184159" }}
        >
          How does today&apos;s session apply to you?
        </h1>

        {/* Text input area */}
        <div className="mb-[24px]">
          <textarea
            className="w-full h-[113px] rounded-[8px] bg-surface px-[14px] py-[15px] font-sans text-[12px] font-normal leading-[18px] text-text-body resize-none outline-none"
            style={{
              border: "0.5px solid rgba(51, 94, 120, 0.3)",
            }}
            placeholder="Write your thoughts here"
          />
        </div>

        {/* Guided Prayer card */}
        <div
          className="rounded-[4px] border-l-[3px] px-[10px] py-[16px] mb-[24px] overflow-hidden"
          style={{
            borderLeftColor: "#335E78",
            backgroundColor: "rgba(51, 94, 120, 0.1)",
          }}
        >
          {/* Guided Prayer label with star icon */}
          <div className="flex items-center gap-[4px] mb-[8px]">
            {/* mdi:stars icon */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M11.99 2C6.47 2 2 6.48 2 12C2 17.52 6.47 22 11.99 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 11.99 2ZM16.23 18L12 15.45L7.77 18L8.89 13.19L5.16 9.96L10.08 9.54L12 5L13.92 9.53L18.84 9.95L15.11 13.18L16.23 18Z"
                fill="#335E78"
              />
            </svg>
            <span
              className="font-sans text-[11px] font-medium italic leading-[15px]"
              style={{ color: "#335E78" }}
            >
              Guided Prayer
            </span>
          </div>

          {/* Prayer text */}
          <p className="font-sans text-[12px] font-normal leading-[16px] text-text-body">
            Father, thank You for being my refuge when life feels loud and
            overwhelming. Teach me what it truly means to be still before You.
          </p>
        </div>

        {/* Pagination — back arrow + dots (no forward arrow on last page) */}
        <div className="flex items-center gap-[24px] mt-[16px]">
          {/* Back arrow button */}
          <Link
            href={`/my-journey/${id}/insight`}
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
          </Link>

          {/* Dots — fourth dot active */}
          <div className="flex items-center gap-[6px]">
            <Link href={`/my-journey/${id}/todays-journey`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
            <Link href={`/my-journey/${id}/context`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
            <Link href={`/my-journey/${id}/insight`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
            <div className="w-[10px] h-[10px] rounded-full bg-primary" />
          </div>
        </div>

        {/* Complete Session button */}
        <div className="mt-[24px]">
          <Link
            href="/my-journey"
            className="w-full h-[42px] rounded-[8px] bg-primary flex items-center justify-center"
          >
            <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
              Complete Session
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
