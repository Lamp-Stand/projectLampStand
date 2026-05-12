"use client";

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import sailboatImg from "../../../public/sailboat.png";
import BottomNav from "../../../components/shared/BottomNav";
import { useRouter } from "next/navigation";

export default function TrustInUncertainty() {
  const router = useRouter();
  const sessions = [
    { id: 1, title: "God Sees the Path Ahead", status: "completed" },
    { id: 2, title: "His Timing Is Never Late", status: "completed" },
    { id: 3, title: "Guidance in the Wilderness", status: "completed" },
    { id: 4, title: "Finding Stillness", status: "completed" },
    { id: 5, title: "Trusting Beyond What You Feel", status: "locked" },
    { id: 6, title: "Letting Go of Self-Control", status: "locked" },
    { id: 7, title: "Resting in God's Sovereignty", status: "locked" },
  ];

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen bg-[#FDFDFD] text-slate-800 pb-24 relative overflow-x-hidden font-sans">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `,
        }}
      />

      {/* Header Section */}
      <div className="relative bg-[#E2E8EC] rounded-b-[40px] pt-12 pb-16 px-6 flex flex-col items-center">
        <div
          onClick={() => router.back()}
          className="absolute top-12 left-6 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-8 h-8 text-[#305C76] stroke-[2.5]" />
        </div>

        {/* Sailboat Image */}
        <div className="w-52 h-48 mt-2 pt-10 mb-2 flex items-center justify-center">
          <Image
            src={sailboatImg.src}
            alt="Sailboat"
            width={100}
            height={100}
            className="w-full h-full object-contain mix-blend-multiply"
          />
        </div>

        <h1 className="text-[20px] font-bold text-[#2A5975] mb-2 text-center">
          Trust in Uncertainty
        </h1>
        <p className="text-[12px] text-slate-500 text-center max-w-[280px] leading-relaxed">
          Learn to rest in God&apos;s unchanging
          <br />
          character even when the path ahead is
          <br />
          unclear or unsettling.
        </p>
      </div>

      {/* Floating Continue Reading Button */}
      <div className="px-6 -mt-6 relative z-10 flex justify-center mb-8">
        <button className="bg-[#345d77] text-white font-semibold text-[13px] px-8 py-3.5 rounded-sm shadow-[0_4px_14px_rgba(52,93,119,0.3)] flex items-center gap-2 hover:bg-[#254b62] active:scale-95 transition-all w-full max-w-[320px] justify-center">
          Continue Reading{" "}
          <Image
            src="/fast-forward.svg"
            alt="Fast Forward"
            width={100}
            height={100}
            className="w-3.5 h-3.5 ml-1"
          />
        </button>
      </div>

      {/* Reading Schedule */}
      <div className="mb-8">
        <h2 className="px-6 text-[15px] font-bold text-slate-700 mb-4">
          Reading Schedule
        </h2>
        <div className="flex px-6 gap-2">
          {[
            { day: "Mon", date: "3", active: true },
            { day: "Tue", date: "4", active: false },
            { day: "Wed", date: "5", active: true },
            { day: "Thu", date: "6", active: true },
            { day: "Fri", date: "7", active: true },
            { day: "Sat", date: "8", active: true },
            { day: "Sun", date: "9", active: true },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center justify-center flex-1 pt-2 pb-2.5 rounded-[10px] ${
                item.active
                  ? "bg-[#345d77] text-white shadow-sm"
                  : "bg-[#dde4eb] text-[#345d77]"
              }`}
            >
              <span
                className={`text-[11px] ${item.active ? "opacity-90" : "opacity-80 font-medium"}`}
              >
                {item.day}
              </span>
              <span className="text-[16px] font-bold mt-0.5">{item.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Overview */}
      <div className="px-6 mb-8 mt-2">
        <h2 className="text-[15px] font-bold text-slate-700 mb-1.5">
          Overview
        </h2>
        <p className="text-[12px] text-slate-500 leading-relaxed pr-8">
          This 7-day path is designed to help you rely on God&apos;s steady
          presence and character when life feels unclear or unpredictable.
        </p>
      </div>

      {/* Sessions */}
      <div className="px-6 mb-8 mt-2">
        <h2 className="text-[15px] font-bold text-slate-700 mb-4">Sessions</h2>
        <div className="flex flex-col">
          {sessions.map((session, idx) => (
            <div key={session.id}>
              <div className="flex items-center justify-between py-3 cursor-pointer group hover:bg-slate-50 transition-colors -mx-2 px-2 rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="mt-[5px] flex items-center justify-center">
                    <Image
                      src={
                        session.status === "locked"
                          ? "/asterix2.svg"
                          : "/asterix.svg"
                      }
                      alt="*"
                      width={100}
                      height={100}
                      className="w-3 h-3"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium tracking-wide">
                      Session {session.id}
                    </span>
                    <h3 className="text-[13px] font-bold text-slate-800 leading-tight mt-0.5">
                      {session.title}
                    </h3>
                  </div>
                </div>
                <div>
                  {session.status === "completed" ? (
                    <div className="w-[26px] h-[26px] rounded-full bg-[#345d77] flex justify-center items-center">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-[14px] h-[14px] ml-0.5 fill-white"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M5 3l14 9-14 9V3z" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-[26px] h-[26px] rounded-full bg-[#E5EDF1] flex justify-center items-center">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-[14px] h-[14px] ml-0.5 fill-white"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d="M5 3l14 9-14 9V3z" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
              {idx < sessions.length - 1 && (
                <div className="w-full h-[1px] bg-slate-100 my-0.5"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      <BottomNav activeTab="paths" />
    </div>
  );
}
