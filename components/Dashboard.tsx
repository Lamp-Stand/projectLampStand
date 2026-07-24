"use client";

import React from "react";
import { Bell, Play } from "lucide-react";
import BottomNav from "@/components/shared/BottomNav";
import sailboatImg from "@/public/sailboat.png";
import frame1 from "@/public/spotlight1.png";
import frame2 from "@/public/spotlight2.png";
import bookImg from "@/public/book-with-leaf.png";
import crownImg from "@/public/crown-with-torch.png";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
export default function Dashboard() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const me = useQuery(api.users.me);
  const homeState = useQuery(api.paths.getHomeState);
  const discoveryPaths = useQuery(api.discovery.getPathsDiscoveryScreen);

  // Default avatar if none provided
  const profileImage =
    me?.image || "https://i.pravatar.cc/150?u=a042581f4e29026704d";
  const firstName = me?.firstName || "there";

  // Calculate progress safely
  let progressPercentage = 0;
  if (homeState && homeState.state === "active") {
    progressPercentage = Math.round(
      (homeState.completedDays.length / homeState.totalDays) * 100,
    );
  } else if (homeState && homeState.state === "complete") {
    progressPercentage = 100;
  }

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen bg-[#FDFDFD] text-slate-800 pb-20 relative overflow-x-hidden font-sans">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `,
        }}
      />

      {/* Header */}
      <header className="flex justify-between items-center px-6 pt-12 pb-6">
        <div className="flex items-center gap-3">
          {/* <img
            src={profileImage}
            alt="Profile"
            className="w-12 h-12 rounded-full object-cover shadow-sm bg-slate-200"
          /> */}
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Hi, {firstName}
            </p>
            {isAuthenticated ? (
              <p className="text-sm text-slate-500 font-medium">Welcome Back</p>
            ) : (
              <p className="text-sm text-slate-500 font-medium">
                Please{" "}
                <a href="/auth" className="text-blue-500 underline">
                  sign in
                </a>{" "}
                to continue
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Active Path Banner */}
      <div className="px-6 mb-8">
        <div
          className="relative rounded-xl bg-[#9BB8C5] flex flex-col justify-end shadow-md group bg-cover bg-[center_top] bg-no-repeat overflow-hidden"
          style={{
            backgroundImage: `url(${sailboatImg.src})`,
            minHeight: "260px",
          }}
        >
          {/* Spacer to push overlay down */}
          <div className="flex-1" />
          {/* Card overlay */}
          <div className="relative z-10 bg-white mx-3 mb-3 p-5 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-[#2A5975] bg-[#E3F0F8] px-2 py-1 rounded">
                {homeState?.state === "active"
                  ? "ACTIVE PATH"
                  : homeState?.state === "complete"
                    ? "COMPLETED PATH"
                    : "NO ACTIVE PATH"}
              </span>
              <span className="text-sm font-semibold text-[#2A5975]">
                {homeState?.state === "active"
                  ? `Day ${homeState.currentDay} of ${homeState.totalDays}`
                  : homeState?.state === "complete"
                    ? "Finished"
                    : ""}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full mb-3 overflow-hidden">
              <div
                className="h-full bg-[#305C76] rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-sm text-slate-500 mb-5">
              {homeState?.state === "active"
                ? "You're making great progress this week"
                : homeState?.state === "complete"
                  ? "You have completed this journey."
                  : "Please select a path to get started."}
            </p>

            <button
              onClick={() => {
                if (homeState?.state === "active") {
                  if (homeState.sessionId) {
                    // Go straight to today's session
                    router.push(
                      `/my-journey/${homeState.pathId}/session?sessionId=${homeState.sessionId}`,
                    );
                  } else {
                    // Today's session already done, go to path overview
                    router.push(`/my-journey/${homeState.pathId}`);
                  }
                } else if (homeState?.state === "complete") {
                  router.push(`/my-journey/${homeState.pathId}`);
                } else {
                  router.push("/paths");
                }
              }}
              className="w-full py-3.5 bg-[#305C76] text-white text-sm font-semibold rounded-lg shadow hover:bg-[#1E4B65] active:scale-[0.98] transition-all"
            >
              {homeState?.state === "active"
                ? "Continue"
                : homeState?.state === "complete"
                  ? "Review Journey"
                  : "Go to Paths"}
            </button>
          </div>
        </div>
      </div>

      {/* Spotlight Section */}
      <div className="mb-8 pl-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Spotlight</h2>
        <div className="flex overflow-x-auto pb-4 space-x-4 hide-scrollbar snap-x snap-mandatory pr-3">
          {/* Spotlight Card 1 */}
          <div className="shrink-0 w-64 h-36 rounded-xl bg-[#345d77] p-6 flex flex-col justify-between relative overflow-hidden shadow-sm snap-start group cursor-pointer">
            <div className="absolute right-0 bottom-0 w-[100%] h-full flex items-end justify-end">
              <img
                src={frame1.src}
                alt="Thumbnail"
                className="w-[100%] h-[100%] object-cover"
              />
            </div>
          </div>

          {/* Spotlight Card 2 */}
          <div className="shrink-0 w-64 h-36 rounded-xl bg-[#496E87] p-4 flex flex-col justify-between relative overflow-hidden shadow-sm snap-start group cursor-pointer">
            {/* Person Face placeholder 2 */}
            <div className="absolute right-0 bottom-0 w-[100%] h-full flex items-end justify-end">
              <img
                src={frame2.src}
                alt="Thumbnail"
                className="w-[100%] h-[100%] object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recommended For You */}
      <div className="mb-24 pl-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">
          Recommended For You
        </h2>
        <div className="flex overflow-x-auto pb-4 space-x-4 hide-scrollbar snap-x snap-mandatory pr-3">
          {discoveryPaths && (
            <div className="group cursor-pointer shrink-0 w-50 snap-start">
              <div className="bg-[rgba(212,221,228,1)] aspect-square rounded-xl mb-3 flex items-center justify-center relative overflow-hidden shadow-sm transition-shadow group-hover:shadow-md">
                {/* Book illustration */}
                <div className="relative w-full h-full flex items-center justify-center transform group-hover:scale-105 transition-transform">
                  <img
                    src={bookImg.src}
                    alt="The Way of Wisdom"
                    className="w-full h-full object-contain p-3"
                  />
                </div>
              </div>
              <h3 className="font-bold text-[15px] text-slate-800 mb-0.5">
                Fear & Anxiety
              </h3>
              <p className="text-[13px] text-slate-400">
                {
                  discoveryPaths.filter((p) => p.category === "Fear & Anxiety")
                    .length
                }{" "}
                Formation Paths
              </p>
            </div>
          )}
        </div>
      </div>

      <BottomNav activeTab="home" />
    </div>
  );
}
