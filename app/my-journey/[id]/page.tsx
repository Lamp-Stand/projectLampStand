"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useEffect, useState } from "react";

// ─── Inline icons ──────────────────────────────────────────────────────────────

function AsteriskActive() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07" stroke="#335E78" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function AsteriskLocked() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07" stroke="#B3B3B3" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function AsteriskDone() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 12L9 17L20 7" stroke="#335E78" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlayActive() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="9" cy="9" r="9" fill="#335E78" />
      <path d="M7.5 6L12 9L7.5 12V6Z" fill="white" />
    </svg>
  );
}

function PlayLocked() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="9" cy="9" r="9" fill="#D9D9D9" />
      <path d="M7.5 6L12 9L7.5 12V6Z" fill="#B3B3B3" />
    </svg>
  );
}

function CheckDone() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="9" cy="9" r="9" fill="#E8F4F0" />
      <path d="M5.5 9L7.5 11L12.5 7" stroke="#2A7A5A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function PathDetailPage() {
  const router = useRouter();
  const livePath = useQuery(api.paths.getLivePath);
  const pathId = livePath?._id as Id<"paths"> | undefined;

  const overview = useQuery(
    api.paths.getPathOverview,
    pathId ? { pathId } : "skip"
  );

  const startPath = useMutation(api.paths.startPath);

  // Auto-start the path for this user if they haven't already
  useEffect(() => {
    if (!pathId || !overview) return;
    // If there's no userPathId yet, this user hasn't started — start it now
    if (!overview.userPathId) {
      startPath({ pathId }).catch(() => {
        // Silently ignore PATH_ALREADY_ACTIVE or other expected errors
      });
    }
  }, [pathId, overview, startPath]);

  // Stable mount-time timestamp used to align reading schedule dates.
  // Captured once in a state initializer so the schedule doesn't drift on re-renders.
  const [mountedAt] = useState(() => Date.now());

  // Guard: livePath resolved to null — no live path exists in the database
  if (livePath === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500 text-sm">Path not found.</p>
      </div>
    );
  }

  // Loading state — only when queries are genuinely loading (still undefined)
  if (livePath === undefined || overview === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-[#335E78] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-slate-500 text-sm">Path not found.</p>
      </div>
    );
  }

  // Find the current available session (the one to continue from)
  const availableSession = overview.sessions.find((s) => s.status === "available");
  const lastCompletedSession = [...overview.sessions].reverse().find((s) => s.status === "completed");
  const firstSession = overview.sessions[0];
  const continueSession = availableSession ?? lastCompletedSession ?? firstSession;
  
  const isReviewing = !availableSession && !!lastCompletedSession;

  // Align the reading schedule dates dynamically so that the current session is today
  const activeSession = overview.sessions.find((s) => s.status === "available");
  const currentDay = activeSession 
    ? activeSession.dayNumber 
    : (overview.sessions.every((s) => s.status === "completed") 
        ? overview.sessions.length 
        : (lastCompletedSession ? lastCompletedSession.dayNumber + 1 : 1));
  const baseTime =
    mountedAt - (Math.min(currentDay, overview.sessions.length) - 1) * 86400000;

  return (
    <div className="relative flex flex-col min-h-screen bg-background overflow-x-hidden">

      {/* ── Hero banner ─────────────────────────────────────────────────── */}
      <div
        className="relative w-full rounded-b-[32px] overflow-hidden pt-[20px] pb-[32px]"
        style={{ backgroundColor: "rgba(51, 94, 120, 0.15)" }}
      >
        {/* Back button */}
        <div className="px-[20px] mb-[16px]">
          <button
            onClick={() => router.back()}
            className="w-[30px] h-[30px] flex items-center justify-center bg-surface rounded-[16px]"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 12H4M4 12L10 6M4 12L10 18" stroke="#335E78" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Thumbnail */}
        <div className="relative w-[186px] h-[206px] mx-auto rounded-[4px] overflow-hidden bg-surface">
          <Image
            src="/icons/images/path_trust_uncertainty.svg"
            alt={overview.title}
            fill
            className="object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "/sailboat.png";
            }}
          />
        </div>

        {/* Title & description */}
        <div className="px-[20px] text-center mt-[12px]">
          <h1
            className="font-sans text-[20px] font-semibold leading-[24px]"
            style={{ color: "#184159" }}
          >
            {overview.title}
          </h1>
          <p
            className="font-sans text-[11px] font-normal leading-[15px] mt-[4px] mx-auto"
            style={{ color: "#535353", maxWidth: "205px" }}
          >
            Learn to rest in God’s unchanging character even when the path ahead is unclear or unsettling.
          </p>
        </div>
      </div>

      {/* ── Continue Reading button ──────────────────────────────────────── */}
      <div className="flex justify-center -mt-[20px]">
        <Link
          href={`/my-journey/1/session?sessionId=${continueSession?.sessionId ?? ""}`}
          className="w-[275px] h-[42px] rounded-[8px] bg-primary flex items-center justify-center gap-[12px]"
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            {isReviewing ? "Review Session" : "Continue Reading"}
          </span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 4L13 12L5 20V4Z" fill="white" />
            <path d="M13 4L21 12L13 20V4Z" fill="white" />
          </svg>
        </Link>
      </div>

      {/* ── Progress chips (Day 1–7) ─────────────────────────────────────── */}
      <div className="pl-[19px] mt-[24px]">
        <p
          className="font-sans text-[14px] font-semibold leading-[15px] mb-[19px]"
          style={{ color: "#535353" }}
        >
          Reading Schedule
        </p>
        <div className="flex gap-[8px] overflow-x-auto pb-[4px] hide-scrollbar">
          {overview.sessions.map((session) => {
            const isActive = session.status === "available";

            // Compute real calendar date for this day slot using the precalculated baseTime
            const d = new Date(baseTime + (session.dayNumber - 1) * 86400000);
            const dateNum = d.getDate();
            const dayAbbr = d.toLocaleDateString("en-US", { weekday: "short" });

            return (
              <div
                key={session.sessionId}
                className="h-[59px] w-[53px] rounded-[8px] overflow-hidden flex flex-col items-center justify-center gap-[4px] shrink-0"
                style={{
                  backgroundColor: isActive ? "#D9D9D9" : "#335E78",
                }}
              >
                <span
                  className="font-sans text-[10px] font-normal"
                  style={{ color: isActive ? "#888888" : "#FFFFFF" }}
                >
                  {dayAbbr}
                </span>
                <span
                  className="font-sans text-[16px] font-medium"
                  style={{ color: isActive ? "#888888" : "#FFFFFF" }}
                >
                  {dateNum}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Overview ────────────────────────────────────────────────────── */}
      <div className="px-[19px] mt-[24px]">
        <p
          className="font-sans text-[14px] font-semibold leading-[15px] mb-[6px]"
          style={{ color: "#535353" }}
        >
          Overview
        </p>
        <p
          className="font-sans text-[11px] font-normal leading-[15px]"
          style={{ color: "#535353" }}
        >
          This {overview.totalDays}-day path is designed to help you rely on God&apos;s steady
          presence and character when life feels unclear or unpredictable.
        </p>
      </div>

      {/* ── Sessions list ────────────────────────────────────────────────── */}
      <div className="px-[19px] mt-[24px] pb-[200px]">
        <p
          className="font-sans text-[14px] font-semibold leading-[15px] mb-[16px]"
          style={{ color: "#535353" }}
        >
          Sessions
        </p>

        <div className="flex flex-col gap-[10px]">
          {overview.sessions.map((session, index) => {
            const isDone = session.status === "completed";
            const isAvailable = session.status === "available";
            const isLocked = session.status === "locked";

            const rowContent = (
              <div className="flex items-center justify-between pr-[24px] py-[4px]">
                <div className="flex gap-[11px] items-center">
                  <div className="shrink-0">
                    {isDone ? <AsteriskDone /> : isAvailable ? <AsteriskActive /> : <AsteriskLocked />}
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <span
                      className="font-sans text-[11px] font-normal leading-[15px]"
                      style={{ color: "#535353" }}
                    >
                      Session {session.dayNumber}
                    </span>
                    <span
                      className="font-sans text-[12px] font-semibold leading-[15px]"
                      style={{ color: isLocked ? "#B3B3B3" : "#1E1E1E" }}
                    >
                      {session.title}
                    </span>
                    {isDone && (
                      <span className="font-sans text-[10px] font-normal" style={{ color: "#2A7A5A" }}>
                        Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Right icon */}
                {isDone ? <CheckDone /> : isAvailable ? <PlayActive /> : <PlayLocked />}
              </div>
            );

            return (
              <div key={session.sessionId}>
                {/* Wrap in Link only if available or done */}
                {!isLocked ? (
                  <Link href={`/my-journey/1/session?sessionId=${session.sessionId}`}>
                    {rowContent}
                  </Link>
                ) : (
                  rowContent
                )}

                {/* Divider */}
                {index < overview.sessions.length - 1 && (
                  <div
                    className="mt-[15px]"
                    style={{ borderTop: "0.5px solid #E8E8E8" }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
