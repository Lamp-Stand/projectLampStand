"use client";

import React, { useRef, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import TodaysJourneySection from "../components/TodaysJourneySection";
import ContextSection from "../components/ContextSection";
import InsightSection from "../components/InsightSection";
import ReflectionSection from "../components/ReflectionSection";

export default function JourneyFlowPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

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
      // console.log("scrol left", scrollLeft);
      const width = container.clientWidth;
      // console.log("width", width);
      const newIndex = Math.round(scrollLeft / width);
      // console.log("new index", newIndex);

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
        />
        <ContextSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 1}
        />
        <InsightSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 2}
        />
        <ReflectionSection
          id={id}
          scrollToSection={scrollToSection}
          isActive={activeIndex === 3}
        />
      </div>
    </div>
  );
}
