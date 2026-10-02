"use client";

import Image from "next/image";
import { Bell, BookOpenText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useConvexAuth, useQuery } from "convex/react";
import AppPage from "@/components/layout/AppPage";
import BottomNav from "@/components/shared/BottomNav";
import { api } from "@/convex/_generated/api";
import dashboardIllustration from "@/public/lampstand-dashboard-illustration.svg";
import fearAnxietyIllustration from "@/public/lampstand-fear-anxiety.jpg";

const SESSION_TITLE = "Naming the Struggle";
const SESSION_DESCRIPTION =
  "When things are uncertain, it's natural to want control and try to figure everything out before moving forward. But this scripture challenges that habit.";

export default function Dashboard() {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const me = useQuery(api.users.me);
  const homeState = useQuery(api.paths.getHomeState);
  const discoveryPaths = useQuery(api.discovery.getPathsDiscoveryScreen);
  const firstName = me?.firstName || "there";
  const isActive = homeState?.state === "active";
  const isComplete = homeState?.state === "complete";
  const currentDay = isActive ? homeState.currentDay : 1;
  const totalDays = isActive ? homeState.totalDays : 7;
  const pathTitle =
    (isActive || isComplete) && homeState.pathTitle
      ? homeState.pathTitle
      : "Trust in Uncertainty";
  const recommendationCount =
    discoveryPaths?.filter((path) => path.category === "Fear & Anxiety")
      .length ?? 6;

  const handlePrimaryAction = () => {
    if (isActive) {
      router.push(
        homeState.sessionId
          ? `/my-journey/${homeState.pathId}/session?sessionId=${homeState.sessionId}`
          : `/my-journey/${homeState.pathId}`,
      );
      return;
    }
    if (isComplete) {
      router.push(`/my-journey/${homeState.pathId}`);
      return;
    }
    router.push("/paths");
  };

  return (
    <AppPage className="pb-journey-footer" backgroundClassName="bg-background">
      <header className="flex h-[146px] items-center justify-between px-8 pt-8">
        <div>
          <p className="text-[12px] font-medium uppercase leading-[14px] text-primary-muted mb-3">
            Hi, {firstName}
          </p>
          <p className="text-[16px] font-medium leading-5 text-primary">
            {isAuthenticated ? "Welcome Back" : "Welcome"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Notifications, 1 unread"
          className="relative mr-1 grid size-8 place-items-center text-primary transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Bell aria-hidden="true" size={20} strokeWidth={1.8} />
          <span className="absolute right-[2px] top-[2px] grid size-[13px] place-items-center rounded-full bg-red-600 text-nano font-medium leading-none text-text-inverse">
            1
          </span>
        </button>
      </header>

      <main className="px-8">
        <section aria-labelledby="active-path-title">
          <div className="relative h-[290px] overflow-hidden rounded-t-md bg-surface-dashboard-card">
            <Image
              src={dashboardIllustration}
              alt="Sailboat crossing rough water beneath storm clouds"
              fill
              priority
              sizes="343px"
              className="object-cover"
            />
          </div>
          <div className="relative h-[312px] rounded-b-md border border-border-card bg-background px-5 pt-[22px]">
            <div className="flex flex-col items-start gap-[11px]">
              <p className="inline-flex w-fit rounded-xs bg-primary-light px-1.5 py-0.5 text-2xs font-medium uppercase leading-tight text-primary">
                {isActive
                  ? `Active path . Day ${currentDay} of ${totalDays}`
                  : isComplete
                    ? "Completed path"
                    : "No active path"}
              </p>
              <div className="flex items-center gap-1 text-primary-muted">
                <BookOpenText aria-hidden="true" size={12} strokeWidth={1.7} />
                <span className="text-2xs font-semibold uppercase leading-tight">
                  Formation in progress
                </span>
              </div>
              <h1
                id="active-path-title"
                className="text-card font-semibold leading-loose text-primary"
              >
                {pathTitle}
              </h1>
              <p className="inline-flex w-fit rounded-xs bg-primary px-3 py-1 text-xs font-normal leading-tight text-text-inverse">
                Day {currentDay}: {SESSION_TITLE} . 7 min
              </p>
              <p className="max-w-full text-base font-normal leading-relaxed text-text-muted">
                {SESSION_DESCRIPTION}
              </p>
            </div>
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="absolute inset-x-4 bottom-[13px] h-12 rounded-md bg-primary px-5 text-md font-medium leading-loose text-text-inverse transition-colors hover:bg-primary-hover active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {isActive
                ? "Continue Today’s Session"
                : isComplete
                  ? "Review Journey"
                  : "Explore Formation Paths"}
            </button>
          </div>
        </section>

        <aside className="mt-10 rounded-xs border-l-[3px] border-primary bg-primary-subtle px-4 py-[14px]">
          <p className="text-sm font-semibold leading-compact text-primary">
            TODAY’S SCRIPTURE
          </p>
          <blockquote className="mt-3 text-base font-normal leading-[20px] text-text-body">
            “Be still, and know that I am God; I will be exalted among the
            nations, I will be exalted in the earth.”
          </blockquote>
          <cite className="mt-1 block text-base font-semibold not-italic leading-compact text-primary">
            Psalm 46:10 (NIV)
          </cite>
        </aside>

        <section aria-labelledby="recommended-title" className="mt-10">
          <h2
            id="recommended-title"
            className="text-base font-medium leading-normal text-surface-dark"
          >
            Recommended For You
          </h2>
          <button
            type="button"
            onClick={() => router.push("/paths")}
            className="group mt-[17px] block w-[146px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <span className="relative block h-[121px] overflow-hidden rounded-xs bg-surface-dashboard-card">
              <span className="absolute left-8 top-[15px] block size-[106px] overflow-hidden">
                <Image
                  src={fearAnxietyIllustration}
                  alt="Book and olive branch illustration"
                  fill
                  sizes="106px"
                  className="translate-x-[9%] -translate-y-[9%] object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </span>
            </span>
            <span className="mt-4 block text-base font-semibold leading-tight text-surface-dark">
              Fear &amp; Anxiety
            </span>
            <span className="mt-1 block text-sm font-normal leading-[13px] text-text-muted">
              {recommendationCount || 6} Formation Paths
            </span>
          </button>
        </section>
      </main>
      <BottomNav activeTab="home" />
    </AppPage>
  );
}
