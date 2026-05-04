import Image from "next/image";
import Link from "next/link";

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Session {
  number: number;
  title: string;
  isUnlocked: boolean;
}

interface PathDetail {
  id: string;
  title: string;
  description: string;
  overview: string;
  thumbnailSrc: string;
  schedule: { day: string; date: number; isCompleted: boolean }[];
  sessions: Session[];
}

// ─── Mock data (replace with API fetch using `id` when backend is ready) ───────
const mockPath: PathDetail = {
  id: "1",
  title: "Trust in Uncertainty",
  description:
    "Learn to rest in God's unchanging character even when the path ahead is unclear or unsettling.",
  overview:
    "This 7-day path is designed to help you rely on God's steady presence and character when life feels unclear or unpredictable.",

  thumbnailSrc: "/icons/images/path_trust_uncertainty.svg",
  schedule: [
    { day: "Mon", date: 3, isCompleted: true },
    { day: "Tue", date: 4, isCompleted: false },
    { day: "Wed", date: 5, isCompleted: true },
    { day: "Thu", date: 6, isCompleted: true },
    { day: "Fri", date: 7, isCompleted: true },
    { day: "Sat", date: 8, isCompleted: true },
  ],
  sessions: [
    { number: 1, title: "God Sees the Path Ahead", isUnlocked: true },
    { number: 2, title: "His Timing Is Never Late", isUnlocked: true },
    { number: 3, title: "Guidance in the Wilderness", isUnlocked: true },
    { number: 4, title: "Finding Stillness", isUnlocked: true },
    { number: 5, title: "Trusting Beyond What You Feel", isUnlocked: false },
    { number: 6, title: "Letting Go of Self-Control", isUnlocked: false },
    { number: 7, title: "Resting in God's Sovereignty", isUnlocked: false },
  ],
};

// ─── Inline icons (no localhost dependency) ────────────────────────────────────

function AsteriskActive() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
        stroke="#335E78"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AsteriskLocked() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07"
        stroke="#B3B3B3"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PlayActive() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="9" cy="9" r="9" fill="#335E78" />
      <path d="M7.5 6L12 9L7.5 12V6Z" fill="white" />
    </svg>
  );
}

function PlayLocked() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="9" cy="9" r="9" fill="#D9D9D9" />
      <path d="M7.5 6L12 9L7.5 12V6Z" fill="#B3B3B3" />
    </svg>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default async function PathDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const path = mockPath; // swap with await fetchPath(id) when backend is ready

  return (
    <div className="flex flex-col min-h-screen bg-background overflow-x-hidden">
      {/* ── Hero banner ───────────────────────────────────────────────────── */}
      <div
        className="relative w-full rounded-b-[32px] overflow-hidden pt-[20px] pb-[32px]"
        style={{ backgroundColor: "rgba(51, 94, 120, 0.15)" }}
      >
        {/* Back button */}
        <div className="px-[20px] mb-[16px]">
          <Link
            href="/my-journey"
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

        {/* Thumbnail */}
        <div className="relative w-[186px] h-[206px] mx-auto rounded-[4px] overflow-hidden bg-surface">
          <Image
            src={path.thumbnailSrc}
            alt={path.title}
            fill
            className="object-cover"
          />
        </div>

        {/* Title & description */}
        <div className="px-[20px] text-center mt-[12px]">
          <h1
            className="font-sans text-[20px] font-semibold leading-[24px]"
            style={{ color: "#184159" }}
          >
            {path.title}
          </h1>
          <p
            className="font-sans text-[11px] font-normal leading-[15px] mt-[4px] mx-auto"
            style={{ color: "#535353", maxWidth: "205px" }}
          >
            {path.description}
          </p>
        </div>
      </div>

      {/* ── Continue Reading button ────────────────────────────────────────── */}
      <div className="flex justify-center mt-[20px] px-[20px]">
        <Link
          href={`/my-journey/${id}/session`}
          className="w-[275px] h-[42px] rounded-[8px] bg-primary flex items-center justify-center gap-[12px]"
        >
          <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
            Continue Reading
          </span>
          {/* Double-forward icon (ion:play-back flipped) */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M5 4L13 12L5 20V4Z" fill="white" />
            <path d="M13 4L21 12L13 20V4Z" fill="white" />
          </svg>
        </Link>
      </div>

      {/* ── Reading Schedule ───────────────────────────────────────────────── */}
      <div className="px-[19px] mt-[24px]">
        <p
          className="font-sans text-[14px] font-semibold leading-[15px] mb-[19px]"
          style={{ color: "#535353" }}
        >
          Reading Schedule
        </p>
        <div className="flex gap-[8px] overflow-x-auto pb-[4px]">
          {path.schedule.map((slot) => (
            <div
              key={`${slot.day}-${slot.date}`}
              className="h-[59px] w-[53px] rounded-[8px] overflow-hidden flex flex-col items-center justify-center gap-[4px] shrink-0"
              style={{
                backgroundColor: slot.isCompleted
                  ? "#335E78"
                  : "rgba(51, 94, 120, 0.2)",
              }}
            >
              <span
                className="font-sans text-[12px] font-normal"
                style={{ color: slot.isCompleted ? "#FFFFFF" : "#335E78" }}
              >
                {slot.day}
              </span>
              <span
                className="font-sans text-[16px] font-medium"
                style={{ color: slot.isCompleted ? "#FFFFFF" : "#335E78" }}
              >
                {slot.date}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Overview ──────────────────────────────────────────────────────── */}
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
          {path.overview}
        </p>
      </div>

      {/* ── Sessions list ──────────────────────────────────────────────────── */}
      <div className="px-[19px] mt-[24px] pb-[32px]">
        <p
          className="font-sans text-[14px] font-semibold leading-[15px] mb-[16px]"
          style={{ color: "#535353" }}
        >
          Sessions
        </p>

        <div className="flex flex-col gap-[10px]">
          {path.sessions.map((session, index) => (
            <div key={session.number}>
              {/* Row */}
              <div className="flex items-center justify-between pr-[24px] py-[4px]">
                <div className="flex gap-[11px] items-center">
                  <div className="shrink-0">
                    {session.isUnlocked ? (
                      <AsteriskActive />
                    ) : (
                      <AsteriskLocked />
                    )}
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <span
                      className="font-sans text-[11px] font-normal leading-[15px]"
                      style={{ color: "#535353" }}
                    >
                      Session {session.number}
                    </span>
                    <span
                      className="font-sans text-[12px] font-semibold leading-[15px]"
                      style={{
                        color: session.isUnlocked ? "#1E1E1E" : "#B3B3B3",
                      }}
                    >
                      {session.title}
                    </span>
                  </div>
                </div>

                {/* Play button — unlocked sessions link into the session carousel */}
                {session.isUnlocked ? (
                  <Link href={`/my-journey/${id}/session`}>
                    <PlayActive />
                  </Link>
                ) : (
                  <PlayLocked />
                )}
              </div>

              {/* Divider (skip last item) */}
              {index < path.sessions.length - 1 && (
                <div
                  className="mt-[15px]"
                  style={{ borderTop: "0.5px solid #E8E8E8" }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
