import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import sailboatImg from '../../../public/sailboat.png';
import BottomNav from '../../../components/BottomNav';

export default function TrustInUncertainty() {
  const sessions = [
    { id: 1, title: 'God Sees the Path Ahead', status: 'completed' },
    { id: 2, title: 'His Timing Is Never Late', status: 'completed' },
    { id: 3, title: 'Guidance in the Wilderness', status: 'completed' },
    { id: 4, title: 'Finding Stillness', status: 'completed' },
    { id: 5, title: 'Trusting Beyond What You Feel', status: 'locked' },
    { id: 6, title: 'Letting Go of Self-Control', status: 'locked' },
    { id: 7, title: "Resting in God's Sovereignty", status: 'locked' },
  ];

  return (
    <div className="max-w-screen-md mx-auto min-h-screen bg-[#FDFDFD] text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      <style dangerouslySetInnerHTML={{
        __html: `
          html, body { max-width: 100vw; overflow-x: hidden; }
          .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `
      }} />

      {/* Header Section */}
      <div className="relative bg-[#E2E8EC] rounded-b-[40px] pt-12 pb-16 px-6 flex flex-col items-center">
        <Link href="/paths" className="absolute top-12 left-6 w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-transform">
          <ArrowLeft className="w-5 h-5 text-[#305C76] stroke-[2.5]" />
        </Link>
        
        {/* Sailboat Image */}
        <div className="w-52 h-48 mt-2 mb-2 flex items-center justify-center">
          <img src={sailboatImg.src} alt="Sailboat" className="w-full h-full object-contain mix-blend-multiply" />
        </div>
        
        <h1 className="text-[20px] font-bold text-[#2A5975] mb-2 text-center">Trust in Uncertainty</h1>
        <p className="text-[12px] text-slate-500 text-center max-w-[280px] leading-relaxed">
          Learn to rest in God&apos;s unchanging<br/>character even when the path ahead is<br/>unclear or unsettling.
        </p>
      </div>

      {/* Floating Continue Reading Button */}
      <div className="px-6 -mt-6 relative z-10 flex justify-center mb-8">
        <button className="bg-[#345d77] text-white font-semibold text-[13px] px-8 py-3.5 rounded-xl shadow-[0_4px_14px_rgba(52,93,119,0.3)] flex items-center gap-2 hover:bg-[#254b62] active:scale-95 transition-all w-full max-w-[320px] justify-center">
          Continue Reading <img src="/fast-forward.svg" alt="Fast Forward" className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>

      {/* Reading Schedule */}
      <div className="mb-8">
        <h2 className="px-6 text-[15px] font-bold text-slate-700 mb-4">Reading Schedule</h2>
        <div className="flex justify-between overflow-x-auto px-6 space-x-2.5 hide-scrollbar">
          {[
            { day: 'Mon', date: '3', active: true },
            { day: 'Tue', date: '4', active: false },
            { day: 'Wed', date: '5', active: true },
            { day: 'Thu', date: '6', active: true },
            { day: 'Fri', date: '7', active: true },
            { day: 'Sat', date: '8', active: true },
          ].map((item, idx) => (
            <div 
              key={idx} 
              className={`flex flex-col items-center justify-center w-[54px] pt-2 pb-2.5 rounded-[10px] shrink-0 ${
                item.active ? 'bg-[#345d77] text-white shadow-sm' : 'bg-[#dde4eb] text-[#345d77]'
              }`}
            >
              <span className={`text-[12px] ${item.active ? 'opacity-90' : 'opacity-80 font-medium'}`}>{item.day}</span>
              <span className="text-[18px] font-bold mt-0.5">{item.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Overview */}
      <div className="px-6 mb-8 mt-2">
        <h2 className="text-[15px] font-bold text-slate-700 mb-1.5">Overview</h2>
        <p className="text-[12px] text-slate-500 leading-relaxed pr-8">
          This 7-day path is designed to help you rely on God&apos;s steady presence and character when life feels unclear or unpredictable.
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
                    <img 
                      src={session.status === 'locked' ? '/asterix2.svg' : '/asterix.svg'} 
                      alt="*" 
                      className="w-3 h-3" 
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium tracking-wide">Session {session.id}</span>
                    <h3 className="text-[13px] font-bold text-slate-800 leading-tight mt-0.5">{session.title}</h3>
                  </div>
                </div>
                <div>
                  {session.status === 'completed' ? (
                    <div className="w-[26px] h-[26px] rounded-full bg-[#345d77] flex justify-center items-center">
                      <svg viewBox="0 0 24 24" className="w-[14px] h-[14px] ml-0.5 fill-white" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 3l14 9-14 9V3z" />
                      </svg>
                    </div>
                  ) : (
                    <div className="w-[26px] h-[26px] rounded-full bg-[#E5EDF1] flex justify-center items-center">
                       <svg viewBox="0 0 24 24" className="w-[14px] h-[14px] ml-0.5 fill-white" xmlns="http://www.w3.org/2000/svg">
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
