import Image from "next/image";
import Link from "next/link";

export default async function ContextPage({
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
            href={`/my-journey/${id}/todays-journey`}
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

        {/* CONTEXT label */}
        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt="Context"
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            CONTEXT
          </span>
        </div>

        {/* Title */}
        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[16px]"
          style={{ color: "#184159" }}
        >
          Historical &amp; Biblical Backgroud
        </h1>

        {/* Body paragraphs */}
        <div className="flex flex-col gap-[18px]">
          <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
            Psalm 46 was written in a time when God&apos;s people were familiar
            with national turmoil, threats from surrounding nations, and the
            instability of life in the ancient Near East. This psalm belongs to a
            collection attributed to the sons of Korah, a Levitical family
            responsible for worship in the temple. Their writings often reflect
            deep trust in God&apos;s protection during seasons of crisis. Psalm
            46 in particular was composed to strengthen the hearts of God&apos;s
            people when everything around them felt
            unstable—politically, militarily, and emotionally.
          </p>
          <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
            The command &ldquo;Be still&rdquo; in Hebrew (raphah) does not
            simply mean &ldquo;be quiet.&rdquo; It means to loosen, to let go,
            to relax your grip. God is speaking into a context of fear and
            unrest, calling His people not to panic, not to strive, and not to
            attempt to control what they cannot control. Instead, He directs them
            to recognize His unmatched power and sovereignty: &ldquo;Know that I
            am God.&rdquo; This is a declaration of divine authority in the
            middle of human uncertainty.
          </p>
          <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
            The psalm also uses vivid imagery—roaring waters, shaking
            mountains, nations in uproar—to show that even when the world
            feels chaotic, God stands firm. The message is that true stillness is
            not found in calm circumstances; it is found in a steady God.
            Historically, this verse served as an anchor for Israel during times
            of conflict, reminding them that God, not their circumstances,
            defined their security.
          </p>
        </div>

        {/* Spacer to push pagination to bottom */}
        <div className="flex-1 min-h-[40px]" />

        {/* Pagination — back arrow, dots, next arrow */}
        <div className="flex items-center justify-between mt-[40px]">
          {/* Back arrow button */}
          <Link
            href={`/my-journey/${id}/todays-journey`}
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

          {/* Dots */}
          <div className="flex items-center gap-[6px]">
            <Link href={`/my-journey/${id}/todays-journey`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
            <div className="w-[10px] h-[10px] rounded-full bg-primary" />
            <Link href={`/my-journey/${id}/insight`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
            <Link href={`/my-journey/${id}/reflection`}>
              <div
                className="w-[10px] h-[10px] rounded-full"
                style={{ backgroundColor: "#B3B3B3" }}
              />
            </Link>
          </div>

          {/* Next arrow button */}
          <Link
            href={`/my-journey/${id}/insight`}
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
