import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  id: string;
  scrollToSection: (index: number) => void;
  isActive: boolean;
};
export default function InsightSection({
  id,
  scrollToSection,
  isActive,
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
      className="min-w-full snap-start h-[100vh] overflow-y-scroll px-[21px] pt-[24px] pb-[20px] flex flex-col"
    >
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

      <div className="flex items-center gap-[4px] mb-[5px]">
        <Image
          src="/icons/ph_read-cv-logo-bold.svg"
          alt="Insight"
          width={12}
          height={12}
          priority
        />
        <span
          className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
          style={{ color: "#92ADBE" }}
        >
          CHARACTER OF GOD INSIGHT
        </span>
      </div>

      <h1
        className="font-sans text-[20px] font-semibold leading-[26px] mb-[20px]"
        style={{ color: "#184159" }}
      >
        What this Reveals About God
      </h1>

      <div
        className="rounded-[4px] border-l-[3px] px-[10px] py-[16px] mb-[24px] overflow-hidden"
        style={{
          borderLeftColor: "#335E78",
          backgroundColor: "rgba(51, 94, 120, 0.1)",
        }}
      >
        <div className="flex items-center gap-[4px] mb-[8px]">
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
            Core Insight
          </span>
        </div>
        <h2
          className="font-sans text-[20px] font-semibold leading-[26px]"
          style={{ color: "#184159" }}
        >
          God is Compassionate &amp; Gracious
        </h2>
      </div>

      <div className="flex flex-col gap-[18px]">
        <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
          The Hebrew word &apos;rachum&apos; signifies a deep, parental-like
          womb-compassion. This reveals that God&apos;s primary posture towards
          His creation is one of tender care. It highlights a desire to help
          those in need, regardless of their merit, showing that His grace is an
          overflowing extension of His innate nature.
        </p>
        <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
          This passage reveals a God who meets His people not with frustration
          or pressure, but with compassion. Instead of demanding that they be
          stronger, smarter, or more in control, He invites them to rest—because
          He understands their fear. His command to &ldquo;be still&rdquo; is
          not a rebuke; it is comfort. It shows a God who sees our striving and
          gently calls us into His peace.
        </p>
      </div>

      <div className="flex-1 min-h-[40px]" />

      <div className="flex items-center justify-between mt-[40px]">
        <button
          onClick={() => scrollToSection(1)}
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

        <div className="flex items-center gap-[6px]">
          <button onClick={() => scrollToSection(0)}>
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#B3B3B3" }}
            />
          </button>
          <button onClick={() => scrollToSection(1)}>
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#B3B3B3" }}
            />
          </button>
          <div className="w-[10px] h-[10px] rounded-full bg-primary" />
          <button onClick={() => scrollToSection(3)}>
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#B3B3B3" }}
            />
          </button>
        </div>

        <button
          onClick={() => scrollToSection(3)}
          className="w-[30px] h-[30px] flex items-center justify-center cursor-pointer"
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
    </section>
  );
}
