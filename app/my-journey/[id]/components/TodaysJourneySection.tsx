import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  id: string;
  scrollToSection: (index: number) => void;
  isActive: boolean;
};

export default function TodaysJourneySection({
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

      <div className="w-full mb-[18px]">
        <Image
          src="/icons/images/Finding_Stillness_1.svg"
          alt="Finding Stillness"
          width={333}
          height={166}
          className="w-full h-auto rounded-[10px]"
          priority
        />
      </div>

      <div className="flex items-center gap-[4px] mb-[5px]">
        <Image
          src="/icons/ph_read-cv-logo-bold.svg"
          alt="Finding Stillness"
          width={12}
          height={12}
          priority
        />
        <span
          className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
          style={{ color: "#7BA1B6" }}
        >
          TODAY&apos;S JOURNEY
        </span>
      </div>

      <h1 className="font-sans text-[24px] font-semibold leading-[33px] text-text-heading mb-[12px]">
        Finding Stillness
      </h1>

      <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body mb-[24px]">
        Finding Stillness invites you to quiet your heart, slow your mind, and
        become aware of God&apos;s steady presence in the midst of life&apos;s
        noise.
      </p>

      <div
        className="rounded-[6px] border-l-[4px] px-[16px] py-[15px] mb-[24px]"
        style={{
          borderLeftColor: "#7BA1B6",
          backgroundColor: "#F3F7FA",
        }}
      >
        <p className="font-sans text-[11px] font-semibold leading-[15px] tracking-[0.5px] uppercase text-text-heading mb-[9px]">
          CORE SCRIPTURE
        </p>
        <p className="font-sans text-[12px] font-regular leading-[18px] text-text-body mb-[6px]">
          &ldquo;Be still, and know that I am God; I will be exalted among the
          nations, I will be exalted in the earth.&rdquo;
        </p>
        <p className="font-sans text-[12px] font-semibold leading-[15px] text-primary">
          Psalm 46:10 (NIV)
        </p>
      </div>

      <div className="flex flex-col gap-[24px] mb-[40px] flex-1">
        <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body">
          When God says, &ldquo;Be still,&rdquo; He is inviting you to release
          your grip on outcomes, on worries, on the need to figure everything
          out. Stillness is an act of trust. It is choosing to pause long enough
          to remember that God is both powerful and present—that He holds your
          story, sees your situation, and is not overwhelmed by what overwhelms
          you. In stillness, we stop carrying what He has already offered to
          carry.
        </p>
        <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body">
          As you walk through this session, allow your heart to slow down. Let
          the noise fall away long enough to hear the truth again: God is near,
          God is steady, and God is God. Stillness is not weakness; it is the
          posture that makes room for His peace to settle in your soul.
        </p>
      </div>

      <div className="flex items-center justify-end gap-[129px] mt-auto">
        <div className="flex items-center gap-[6px]">
          <div className="w-[10px] h-[10px] rounded-full bg-primary" />
          <button onClick={() => scrollToSection(1)} aria-label="Go to Context">
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#B0B0B0" }}
            />
          </button>
          <button onClick={() => scrollToSection(2)} aria-label="Go to Insight">
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#C8C8C8" }}
            />
          </button>
          <button
            onClick={() => scrollToSection(3)}
            aria-label="Go to Reflection"
          >
            <div
              className="w-[10px] h-[10px] rounded-full"
              style={{ backgroundColor: "#D9D9D9" }}
            />
          </button>
        </div>

        <button
          onClick={() => scrollToSection(1)}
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
