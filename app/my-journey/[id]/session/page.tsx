"use client";

import React, { useRef, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import TodaysJourneySection from "../components/TodaysJourneySection";
import ContextSection from "../components/ContextSection";
import InsightSection from "../components/InsightSection";
import ReflectionSection from "../components/ReflectionSection";
import { mockPathDetails } from "../../mockData";

export default function JourneyFlowPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const pathDetail = mockPathDetails[id] || mockPathDetails["1"];
  const currentSession = pathDetail.sessions[0]; // Just taking the first session for mock purposes
  const sessionContent = currentSession.content;

  const scrollToSection = (index: number) => {
    if (containerRef.current) {
      const container = containerRef.current;
      container.scrollTo({
        left: container.clientWidth * index,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    console.log(activeIndex);
    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const scrollLeft = container.scrollLeft;
      const width = container.clientWidth;
      const newIndex = Math.round(scrollLeft / width);

      setActiveIndex((prevIndex) =>
        prevIndex !== newIndex ? newIndex : prevIndex,
      );
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div
        ref={containerRef}
        className="flex-1 flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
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
          content={sessionContent.todaysJourney}
        />
        <ContextSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 1}
          content={sessionContent.context}
        />
        <InsightSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 2}
          content={sessionContent.insight}
        />
        <ReflectionSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 3}
          content={sessionContent.reflection}
        />
      </div>
    </div>
  );
}
