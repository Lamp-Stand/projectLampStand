"use client";

import BottomNav from "@/components/shared/BottomNav";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import Pathcard from "@/components/shared/Pathcard";
import AppPage from "@/components/layout/AppPage";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { CATEGORIES } from "@/lib/constants";
import { useState } from "react";
import Image from "next/image";

const IMAGE_MAP: Record<string, string> = {
  "Trust in Uncertainty": "/sailboat.png",
  "When Anxiety Won't Stop": "/book-communion.png",
  "Fear of Failure": "/dove.png",
  "When the Worst Happens": "/book-with-leaf.png",
  "Afraid of What People Think": "/crown-with-torch.png",
  "When You Don't Feel Safe": "/sailboat.png",
};

// ─── Coming-Soon Pathcard (mimics original Pathcard UI) ──────────────────────

function ComingSoonPathcard({
  pathId,
  title,
  description,
  totalTaps,
  userHasTapped,
  image,
}: {
  pathId: Id<"paths">;
  title: string;
  description: string;
  totalTaps: number;
  userHasTapped: boolean;
  image: string;
}) {
  const recordTap = useMutation(api.discovery.recordTap);
  const [tapped, setTapped] = useState(userHasTapped);
  const [localCount, setLocalCount] = useState(totalTaps);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleTap = async () => {
    if (tapped || isLoading) return;
    setIsLoading(true);

    // Optimistic update
    setTapped(true);
    setLocalCount((c) => c + 1);

    try {
      await recordTap({ pathId });
      setShowConfirmation(true);
      setTimeout(() => setShowConfirmation(false), 3500);
    } catch {
      // Rollback on error
      setTapped(false);
      setLocalCount((c) => c - 1);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      onClick={handleTap}
      className={`relative flex justify-between items-center p-3.5 bg-white rounded-sm border transition-shadow ${
        tapped
          ? "border-slate-200 shadow-none bg-slate-50 cursor-default"
          : "cursor-pointer border-slate-100 shadow-card-subtle hover:shadow-card-hover group"
      }`}
    >
      {/* Left Content */}
      <div className="flex-1 pr-3">
        <div className="flex items-center text-neutral mb-1.5 gap-1.5">
          <span className="text-2xs font-bold tracking-[0.06em] uppercase">
            Coming Soon — Tap to Express Interest
          </span>
        </div>
        <h3 className="font-bold text-slate-800 text-compact mb-1.5 leading-tight tracking-[0.01em]">
          {title}
        </h3>
        <p className="text-xs text-slate-500 leading-[1.3] pr-2 opacity-90 mb-2">
          {description}
        </p>

        {/* Interest counter */}
        <div className="flex items-center gap-1h">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="var(--color-primary-context)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="9" cy="7" r="4" stroke="var(--color-primary-context)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="var(--color-primary-context)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="var(--color-primary-context)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span
            className="font-sans text-2xs font-medium transition-all duration-300"
            style={{ color: localCount > 0 ? "var(--color-primary)" : "var(--color-primary)" }}
          >
            {localCount > 0
              ? `${localCount.toLocaleString()} ${localCount === 1 ? "person is" : "people are"} waiting`
              : "Be the first to express interest"}
          </span>
        </div>
      </div>

      {/* Right Thumbnail */}
      <div className={`w-[86px] h-[86px] shrink-0  rounded-lg flex items-center justify-center overflow-hidden transform transition-transform ${!tapped && "group-hover:scale-[1.02]"}`}>
        <Image
          src={image}
          alt={title}
          width={85}
          height={85}
          className={`w-[95%] h-[95%] object-contain mix-blend-multiply ${tapped ? '' : ''}`}
        />
      </div>

      {/* Inline confirmation toast */}
      {showConfirmation && (
        <div className="absolute inset-x-0 -bottom-[1px] rounded-b-[12px] bg-primary px-[18px] py-[8px] flex items-center gap-3 z-10">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="font-sans text-2xs font-medium text-white leading-[12px]">
            We&apos;ve noted your interest. You&apos;ll be notified.
          </span>
        </div>
      )}
    </div>
  );
}
// ─── Page ──────────────────────────────────────────────────────────────────────

export default function CategoryPathsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const category = CATEGORIES.find((cat) => cat.id.toString() === id);
  const paths = useQuery(api.discovery.getPathsDiscoveryScreen);

  if (!category) {
    return <div className="p-6 text-slate-500">Category not found.</div>;
  }

  const categoryPaths = paths?.filter(
    (p) => p.category === category.title
  );

  const livePaths = categoryPaths?.filter((p) => p.isLive) ?? [];
  const comingSoonPaths = categoryPaths?.filter((p) => !p.isLive) ?? [];

  return (
    <AppPage className="pb-24 sm:border-slate-200">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <div
          onClick={() => router.back()}
          className="mr-4 flex-shrink-0 cursor-pointer text-primary-active transition-transform hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </div>
      </header>

      {/* Subtitle */}
      <div className="px-6 mb-5">
        <h2 className="mt-7 mb-5 text-lg font-semibold leading-tight text-primary-deep">
          {category.title}
        </h2>
        <p className="text-caption text-slate-500 leading-snug pr-8 tracking-[0.01em]">
          {category.description}
        </p>
      </div>

      {/* Search Input */}
      <div className="px-6 mb-6">
        <div className="relative w-full shadow-sm rounded-lg overflow-hidden border border-slate-200 bg-white">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-primary-active" />
          </div>
          <input
            type="text"
            placeholder="Search Topics..."
            className="w-full pl-9 pr-4 py-2.5 text-sm text-slate-700 bg-transparent border-0 outline-none focus:ring-0 placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>

      {/* Loading */}
      {paths === undefined && (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      )}

      {paths !== undefined && (
        <div className="px-6 space-y-3">
          {/* Live paths first */}
          {livePaths.map((p) => (
            <Link href={`/my-journey/${p.pathId}`} key={p.pathId} className="block relative">
              <Pathcard
                title={p.title}
                image={IMAGE_MAP[p.title] || "/sailboat.png"}
                description={p.description}
                duration="7 days"
              />
              <div className="absolute top-0 right-0 z-10 flex items-center gap-1.5 rounded-bl-sm bg-primary px-2 py-1 text-nano font-bold uppercase tracking-wider text-white shadow-sm">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                Available Now
              </div>
            </Link>
          ))}

          {/* Coming soon paths */}
          {comingSoonPaths.map((p) => (
            <ComingSoonPathcard
              key={p.pathId}
              pathId={p.pathId as Id<"paths">}
              title={p.title}
              description={p.description}
              totalTaps={p.totalTaps}
              userHasTapped={p.userHasTapped}
              image={IMAGE_MAP[p.title] || "/sailboat.png"}
            />
          ))}
        </div>
      )}

      <BottomNav activeTab="paths" />
    </AppPage>
  );
}
