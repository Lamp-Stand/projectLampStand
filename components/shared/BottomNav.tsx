import Image from "next/image";
import Link from "next/link";

interface BottomNavProps {
  activeTab: "home" | "paths" | "journey" | "profile";
}

export default function BottomNav({ activeTab }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-screen-md mx-auto bg-white border-t border-slate-200 shadow-xl flex justify-around items-center py-8 z-50">
      <Link
        href="/dashboard"
        className="flex flex-col items-center gap-1 min-w-[64px] group"
      >
        <Image
          src="/home-icon.svg"
          alt="Home"
          width={500}
          height={500}
          className="w-9 h-9"
          style={{ opacity: activeTab === "home" ? 1 : 0.6 }}
        />
        <span
          className={`text-[12px] font-semibold transition-colors ${activeTab === "home" ? "text-[#305C76] font-bold" : "group-hover:text-slate-600"}`}
        >
          Home
        </span>
      </Link>
      <Link
        href="/paths"
        className="flex flex-col items-center gap-1 min-w-[64px] group"
      >
        <Image
          src="/path.svg"
          alt="Paths"
          width={500}
          height={500}
          className="w-9 h-9"
          style={{ opacity: activeTab === "paths" ? 1 : 0.8 }}
        />
        <span
          className={`text-[12px] font-semibold transition-colors ${activeTab === "paths" ? "text-[#305C76] font-bold" : "group-hover:text-slate-600"}`}
        >
          Paths
        </span>
      </Link>
      <Link
        href="/my-journey"
        className="flex flex-col items-center gap-1 min-w-[64px] group"
      >
        <Image
          src="/journey.svg"
          alt="My Journey"
          width={500}
          height={500}
          className="w-9 h-9"
          style={{ opacity: activeTab === "journey" ? 1 : 0.8 }}
        />
        <span
          className={`text-[12px] font-semibold transition-colors ${activeTab === "journey" ? "text-[#305C76] font-bold" : "group-hover:text-slate-600"}`}
        >
          My Journey
        </span>
      </Link>
      <Link
        href="/profile"
        className="flex flex-col items-center gap-1 min-w-[64px] group"
      >
        <Image
          src="/profile-icon.svg"
          alt="Profile"
          width={500}
          height={500}
          className="w-9 h-9"
          style={{ opacity: activeTab === "profile" ? 1 : 0.8 }}
        />
        <span
          className={`text-[12px] font-semibold transition-colors ${activeTab === "profile" ? "text-[#305C76] font-bold" : "group-hover:text-slate-600"}`}
        >
          Profile
        </span>
      </Link>
    </nav>
  );
}
