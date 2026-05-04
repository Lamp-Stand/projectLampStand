import Link from "next/link";
import Image from "next/image";

// ─── Types ─────────────────────────────────────────────────────────────────────
// This shape matches what a backend response would look like.
// When you connect to the backend, replace `mockPaths` with your API fetch.

interface JourneyPath {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  thumbnailSrc: string;
}

// ─── Mock data (replace with real API call when backend is ready) ──────────────
const mockPaths: JourneyPath[] = [
  {
    id: "1",
    title: "Trust in Uncertainty",
    description: "Grow in understanding God's character through these curated paths",
    durationDays: 7,
    thumbnailSrc: "/icons/images/Finding_Stillness_1.svg",
  },
  {
    id: "2",
    title: "Finding Stillness",
    description: "Quiet your heart and become aware of God's steady presence in life's noise.",
    durationDays: 5,
    thumbnailSrc: "/icons/images/Finding_Stillness_1.svg",
  },
];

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
        stroke="#335E78"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 2V6M8 2V6M3 10H21"
        stroke="#335E78"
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
      className="flex items-stretch w-full rounded-[8px] overflow-hidden border"
      style={{ borderColor: "#E8E8E8" }}
    >
      {/* Text content */}
      <div className="flex-1 px-[13px] py-[9px] flex flex-col justify-between min-h-[103px]">
        {/* Duration badge */}
        <div className="flex items-center gap-[3px]">
          <CalendarIcon />
          <span
            className="font-sans text-[11px] font-medium leading-[15px]"
            style={{ color: "#335E78" }}
          >
            {path.durationDays} days
          </span>
        </div>

        {/* Title */}
        <p
          className="font-sans text-[16px] font-semibold leading-[15px] mt-[24px]"
          style={{ color: "#535353" }}
        >
          {path.title}
        </p>

        {/* Description */}
        <p
          className="font-sans text-[11px] font-normal leading-[15px] mt-[8px]"
          style={{ color: "#535353", maxWidth: "205px" }}
        >
          {path.description}
        </p>
      </div>

      {/* Thumbnail */}
      <div
        className="relative shrink-0 w-[85px] rounded-[4px] overflow-hidden m-[9px]"
        style={{ backgroundColor: "#1E1E1E", minHeight: "85px" }}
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
    <div className="flex-1 flex flex-col items-center justify-center text-center px-[21px]">
      <h1
        className="font-sans text-[20px] font-semibold leading-[22px] mb-[8px]"
        style={{ color: "#184159" }}
      >
        No path selected
      </h1>
      <p
        className="font-sans text-[12px] font-normal leading-[18px] text-text-body mb-[78px]"
      >
        Sorry you do not have an active path selected.
      </p>
      <Link
        href="/paths"
        className="w-[275px] h-[42px] rounded-[8px] bg-primary flex items-center justify-center"
      >
        <span className="font-sans text-[14px] font-medium leading-[22px] text-white">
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
    <div className="flex flex-col min-h-screen bg-background">
      {hasPaths ? (
        <div className="flex-1 px-[21px] pt-[24px] pb-[20px]">
          {/* Page heading */}
          <h1
            className="font-sans text-[20px] font-semibold leading-[26px] mb-[20px]"
            style={{ color: "#184159" }}
          >
            My Journey
          </h1>

          {/* Path list */}
          <div className="flex flex-col gap-[12px]">
            {mockPaths.map((path) => (
              <PathCard key={path.id} path={path} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}