"use client";

import React, { useRef, useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import TodaysJourneySection from "../components/TodaysJourneySection";
import ContextSection from "../components/ContextSection";
import InsightSection from "../components/InsightSection";
import PersonalApplicationSection from "../components/ApplicationSection";
import GuidedPrayerSection from "../components/GuidedPrayerSection";

export default function JourneyFlowPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId") as Id<"sessions"> | null;

  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Fetch real session content from Convex
  const sessionData = useQuery(
    api.paths.getSessionContent,
    sessionId ? { sessionId } : "skip",
  );

  const scrollToSection = (index: number) => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        left: containerRef.current.clientWidth * index,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const newIndex = Math.round(container.scrollLeft / container.clientWidth);
      setActiveIndex((prev) => (prev !== newIndex ? newIndex : prev));
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Loading state
  if (!sessionId || sessionData === undefined) {
    return (
      <div className="flex items-center justify-center h-[100dvh]">
        <div className="w-8 h-8 border-4 border-[#335E78] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (sessionData === null) {
    return (
      <div className="flex items-center justify-center h-[100dvh]">
        <p className="text-slate-500 text-sm">Session not found.</p>
      </div>
    );
  }

  // ── Map Convex fields → component content shapes ──────────────────────────

  const todaysJourneyContent = {
    title: sessionData.title,
    description: sessionData.applicationText ?? "",
    scriptureText: sessionData.scriptureVerse ?? "",
    scriptureReference: sessionData.scriptureReference ?? "",
    paragraphs: [] as string[],
    thumbnailSrc: "/icons/images/path_trust_uncertainty.svg",
  };

  const contextContent = {
    title: "Historical & Biblical Background",
    paragraphs: sessionData.scriptureContext
      ? [sessionData.scriptureContext]
      : ["Context coming soon."],
  };

  const insightContent = {
    coreInsight: sessionData.insightText
      ? sessionData.insightText.split(".")[0] + "."
      : "God is Compassionate & Gracious",
    title: "What this Reveals About God",
    paragraphs: sessionData.insightText
      ? [sessionData.insightText]
      : ["Insight coming soon."],
  };

  const personalApplicationContent = {
    title: "Formation Questions",
    questions: sessionData.reflectionQuestions ?? [
      "What area of your life feels most uncertain right now?",
      "How do you usually respond when you don't have control?",
      "What would it look like to trust God in this situation?",
    ],
  };

  const guidedPrayerContent = {
    title: "Talk to God",
    prayerText: sessionData.guidedPrayer ?? "",
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-background">
      <div
        ref={containerRef}
        className="flex-1 flex overflow-x-hidden snap-x snap-mandatory hide-scrollbar"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <style jsx>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        <TodaysJourneySection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 0}
          content={todaysJourneyContent}
        />
        <ContextSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 1}
          content={contextContent}
        />
        <InsightSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 2}
          content={insightContent}
        />
        <PersonalApplicationSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 3}
          content={personalApplicationContent}
        />
        <GuidedPrayerSection
          id={id}
          sessionId={sessionId}
          dayNumber={sessionData.dayNumber}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 4}
          content={guidedPrayerContent}
        />
      </div>
    </div>
  );
}
