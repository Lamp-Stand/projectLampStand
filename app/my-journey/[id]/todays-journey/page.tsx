import Image from "next/image";
import Link from "next/link";

export default async function TodaysJourneyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Content area */}
      <div className="flex-1 px-[21px] pt-[24px] pb-[20px]">
        {/* Banner image */}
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

        {/* TODAY'S JOURNEY label */}
        <div className="flex items-center gap-[4px] mb-[5px]">
          {/* ph:read-cv-logo-bold icon */}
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

        {/* Title */}
        <h1 className="font-sans text-[24px] font-semibold leading-[33px] text-text-heading mb-[12px]">
          Finding Stillness
        </h1>

        {/* Description */}
        <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body mb-[24px]">
          Finding Stillness invites you to quiet your heart, slow your mind, and
          become aware of God&apos;s steady presence in the midst of life&apos;s
          noise.
        </p>

        {/* Core Scripture card */}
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

        {/* Body paragraphs */}
        <div className="flex flex-col gap-[24px] mb-[40px]">
          <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body">
            When God says, &ldquo;Be still,&rdquo; He is inviting you to release
            your grip on outcomes, on worries, on the need to figure everything
            out. Stillness is an act of trust. It is choosing to pause long
            enough to remember that God is both powerful and present—that He
            holds your story, sees your situation, and is not overwhelmed by
            what overwhelms you. In stillness, we stop carrying what He has
            already offered to carry.
          </p>
          <p className="font-sans text-[14px] font-regular leading-[22px] text-text-body">
            As you walk through this session, allow your heart to slow down. Let
            the noise fall away long enough to hear the truth again: God is
            near, God is steady, and God is God. Stillness is not weakness; it
            is the posture that makes room for His peace to settle in your soul.
          </p>
        </div>

        {/* Pagination dots and next arrow */}
        <div className="flex items-center justify-end gap-[129px]">
          {/* Dots */}
          <div className="flex items-center gap-[6px]">
            <div className="w-[10px] h-[10px] rounded-full bg-primary" />
            <Link href={`/my-journey/${id}/context`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B0B0B0" }}
              />
            </Link>
            <Link href={`/my-journey/${id}/insight`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#C8C8C8" }}
              />
            </Link>
            <Link href={`/my-journey/${id}/reflection`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#D9D9D9" }}
              />
            </Link>
          </div>

          {/* Next arrow button */}
          <Link
            href={`/my-journey/${id}/context`}
            className="w-[30px] h-[30px] flex items-center justify-center"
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
          </Link>
        </div>
      </div>
    </div>
  );
}
