import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { SessionContent } from "../../mockData";

type Props = {
  id: string;
  sessionId: Id<"sessions">;
  scrollToSection: (index: number) => void;
  isActive: boolean; // Add this prop
  content: SessionContent["reflection"];
};

export default function ReflectionSection({
  id,
  sessionId,
  scrollToSection,
  isActive,
  content,
}: Props) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const completeSession = useMutation(api.paths.completeSession);
  const [isCompleting, setIsCompleting] = React.useState(false);

  const handleComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    try {
      const result = await completeSession({ sessionId });
      if (result.pathComplete) {
        // Go to feedback which then routes to the final completion screen
        router.push(`/my-journey/${id}/feedback`);
      } else {
        // Just go back to the path overview for the next day
        router.push(`/my-journey/${id}`);
      }
    } catch (error) {
      console.error("Failed to complete session:", error);
      setIsCompleting(false);
    }
  };

  // Reset scroll when this section becomes active
  useEffect(() => {
    if (isActive && sectionRef.current) {
      sectionRef.current.scrollTop = 0;
      console.log("Reflection", isActive);
    }
  }, [isActive]);
  console.log("Reflection", isActive);
  return (
    <section
      ref={sectionRef}
      className="min-w-full snap-start h-full flex flex-col overflow-hidden"
    >
      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-[21px] pt-[24px] pb-[100px] hide-scrollbar">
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

        <h1
          className="font-sans text-[20px] font-semibold leading-[26px] mb-[16px]"
          style={{ color: "#184159" }}
        >
          {content.title}
        </h1>

        {/* Reflection questions */}
        {content.reflectionQuestions && content.reflectionQuestions.length > 0 && (
          <div className="flex flex-col gap-[10px] mb-[24px]">
            {content.reflectionQuestions.map((q, i) => (
              <div key={i} className="flex gap-[8px] items-start">
                <span
                  className="font-sans text-[12px] font-semibold shrink-0 mt-[1px]"
                  style={{ color: "#335E78" }}
                >
                  {i + 1}.
                </span>
                <p className="font-sans text-[12px] font-normal leading-[18px] text-text-body">
                  {q}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mb-[24px]">
          <textarea
            className="w-full h-[113px] rounded-[8px] bg-surface px-[14px] py-[15px] font-sans text-[12px] font-normal leading-[18px] text-text-body resize-none outline-none"
            style={{ border: "0.5px solid rgba(51, 94, 120, 0.3)" }}
            placeholder="Write your thoughts here"
          />
        </div>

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
              Guided Prayer
            </span>
          </div>
          <p className="font-sans text-[12px] font-normal leading-[16px] text-text-body">
            {content.guidedPrayer}
          </p>
        </div>
      </div>

      {/* Fixed Footer Navigation */}
      <div className="px-[21px] py-[25px] bg-background border-t border-slate-100 flex flex-col gap-[20px]">
        <div className="flex items-center justify-center relative">
          {/* Left Arrow */}
          <button
            onClick={() => scrollToSection(2)}
            className="absolute left-0 w-[30px] h-[30px] flex items-center justify-center cursor-pointer"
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

          {/* Dots Centered */}
          <div className="flex items-center gap-[10px]">
            <button onClick={() => scrollToSection(0)}>
              <div className="w-[10px] h-[10px] rounded-full bg-[#C4C4C4]" />
            </button>
            <button onClick={() => scrollToSection(1)}>
              <div className="w-[10px] h-[10px] rounded-full bg-[#C4C4C4]" />
            </button>
            <button onClick={() => scrollToSection(2)}>
              <div className="w-[10px] h-[10px] rounded-full bg-[#C4C4C4]" />
            </button>
            <div className="w-[10px] h-[10px] rounded-full bg-[#335E78]" />
          </div>
        </div>
        <button
          onClick={handleComplete}
          disabled={isCompleting}
          className="w-full h-[42px] rounded-[8px] bg-primary flex items-center justify-center mt-4 disabled:opacity-50"
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            {isCompleting ? "Completing..." : "Complete Session"}
          </span>
        </button>
      </div>
    </section>
  );
}
