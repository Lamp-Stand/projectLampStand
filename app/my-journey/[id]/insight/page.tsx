import Image from "next/image";
import Link from "next/link";

export default async function InsightPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Content area */}
      <div className="flex-1 px-[21px] pt-[24px] pb-[20px]">
        {/* Back button */}
        <div className="mb-[24px]">
          <Link
            href={`/my-journey/${id}/context`}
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

        {/* CHARACTER OF GOD INSIGHT label */}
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

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[20px]"
          style={{ color: "#184159" }}
        >
          What this Reveals About God
        </h1>

        {/* Core Insight card */}
        <div
          className="rounded-[4px] border-l-[3px] px-[10px] py-[16px] mb-[24px] overflow-hidden"
          style={{
            borderLeftColor: "#335E78",
            backgroundColor: "rgba(51, 94, 120, 0.1)",
          }}
        >
          {/* Core Insight label with star icon */}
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
              Core Insight
            </span>
          </div>

          {/* Core Insight title */}
          <h2
            className="font-sans text-[20px] font-semibold leading-[26px]"
            style={{ color: "#184159" }}
          >
            God is Compassionate &amp; Gracious
          </h2>
        </div>

        {/* Body paragraphs */}
        <div className="flex flex-col gap-[18px]">
          <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
            The Hebrew word &apos;rachum&apos; signifies a deep, parental-like
            womb-compassion. This reveals that God&apos;s primary posture
            towards His creation is one of tender care. It highlights a desire to
            help those in need, regardless of their merit, showing that His grace
            is an overflowing extension of His innate nature.
          </p>
          <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
            This passage reveals a God who meets His people not with frustration
            or pressure, but with compassion. Instead of demanding that they be
            stronger, smarter, or more in control, He invites them to
            rest—because He understands their fear. His command to &ldquo;be
            still&rdquo; is not a rebuke; it is comfort. It shows a God who sees
            our striving and gently calls us into His peace.
          </p>
        </div>

        {/* Spacer to push pagination to bottom */}
        <div className="flex-1 min-h-[40px]" />

        {/* Pagination — back arrow, dots, next arrow */}
        <div className="flex items-center justify-between mt-[40px]">
          {/* Back arrow button */}
          <Link
            href={`/my-journey/${id}/context`}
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

          {/* Dots — third dot active */}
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
            <div className="w-[10px] h-[10px] rounded-full bg-primary" />
            <Link href={`/my-journey/${id}/reflection`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
          </div>

          {/* Next arrow button */}
          <Link
            href={`/my-journey/${id}/reflection`}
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
