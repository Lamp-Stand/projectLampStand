import Link from "next/link";
import Image from "next/image";

// ─── Types ─────────────────────────────────────────────────────────────────────
// This shape matches what a backend response would look like.
// When you connect to the backend, replace `mockPaths` with your API fetch.

import { JourneyPath, mockPaths } from "./mockData";
import JourneyPage from "@/components/layout/JourneyPage";

// ─── Calendar Icon ─────────────────────────────────────────────────────────────
function CalendarIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="17"
        rx="2"
        stroke="var(--color-primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 2V6M8 2V6M3 10H21"
        stroke="var(--color-primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Path Card ─────────────────────────────────────────────────────────────────
function PathCard({ path }: { path: JourneyPath }) {
  return (
    <Link
      href={`/my-journey/${path.id}`}
      className="flex items-stretch w-full rounded-md overflow-hidden border"
      style={{ borderColor: "var(--color-border-card)" }}
    >
      {/* Text content */}
      <div className="flex-1 px-[13px] py-[9px] flex flex-col justify-between min-h-[103px]">
        {/* Duration badge */}
        <div className="flex items-center gap-[3px]">
          <CalendarIcon />
          <span
            className="font-sans text-xs font-medium leading-compact"
            style={{ color: "var(--color-primary)" }}
          >
            {path.durationDays} days
          </span>
        </div>

        {/* Title */}
        <p
          className="font-sans text-md font-semibold leading-xl mt-journey-section"
          style={{ color: "var(--color-text-body)" }}
        >
          {path.title}
        </p>

        {/* Description */}
        <p
          className="font-sans text-xs font-normal leading-compact mt-[8px]"
          style={{ color: "var(--color-text-body)", maxWidth: "250px" }}
        >
          {path.description}
        </p>
      </div>

      {/* Thumbnail */}
      <div
        className="relative shrink-0 w-[85px] rounded-xs overflow-hidden m-[9px]"
        style={{
          backgroundColor: "var(--color-surface-dark)",
          minHeight: "85px",
        }}
      >
        <Image
          src={path.thumbnailSrc}
          alt={path.title}
          fill
          className="object-cover"
        />
      </div>
    </Link>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center px-9">
      <h1
        className="font-sans text-lg font-semibold leading-loose mb-[8px]"
        style={{ color: "var(--color-primary-ink)" }}
      >
        No path selected
      </h1>
      <p className="font-sans text-sm font-normal leading-normal text-text-body mb-[78px]">
        Sorry you do not have an active path selected.
      </p>
      <Link
        href="/paths"
        className="w-[275px] h-journey-button rounded-md bg-primary flex items-center justify-center"
      >
        <span className="font-sans text-base font-medium leading-loose text-white">
          Go to Paths
        </span>
      </Link>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function MyJourneyPage() {
  const hasPaths = mockPaths.length > 0;

  return (
    <JourneyPage>
      {hasPaths ? (
        <div className="flex-1 px-9 pt-journey-section pb-[20px]">
          {/* Page heading */}
          <h1
            className="font-sans text-lg font-semibold leading-[26px] mb-[20px]"
            style={{ color: "var(--color-primary-ink)" }}
          >
            My Journey
          </h1>

          {/* Path list */}
          <div className="flex flex-col gap-5">
            {mockPaths.map((path) => (
              <PathCard key={path.id} path={path} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </JourneyPage>
  );
}
