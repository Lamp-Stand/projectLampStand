import React from 'react';
import BottomNav from '../../components/BottomNav';
import { ArrowLeft, Search } from 'lucide-react';
import Link from 'next/link';

// Image Assets
import sailboatImg from '../../public/sailboat.png';
import bookImg from '../../public/book-with-leaf.png';
import crownImg from '../../public/crown-with-torch.png';
import doveImg from '../../public/dove.png';
import communionImg from '../../public/book-communion.png';

export default function Paths() {
  const journeys = [
    { title: "Trust in Uncertainty", image: sailboatImg },
    { title: "Healing the Heart", image: communionImg },
    { title: "Peace in Pressure", image: doveImg },
    { title: "The Way of Wisdom", image: bookImg },
    { title: "Living Out Your Calling", image: crownImg },
    { title: "Faithfulness in Waiting", image: sailboatImg },
  ];

  return (
    <div className="max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      <style dangerouslySetInnerHTML={{
        __html: `
          html, body { max-width: 100vw; overflow-x: hidden; }
          .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
        `
      }} />

      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <Link href="/dashboard" className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0">
          <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
        </Link>
        <h1 className="text-xl font-semibold text-[#2A5975] flex-1 text-center pr-10">Formation Paths</h1>
      </header>

      {/* Subtitle */}
      <div className="px-6 mb-5">
        <h2 className="text-[#2A5975] font-semibold text-[17px] mb-2 leading-tight">Choose a 7-day journey</h2>
        <p className="text-[13px] text-slate-500 leading-snug pr-8 tracking-[0.01em]">
          Grow in understanding God&apos;s character<br/>through these curated paths
        </p>
      </div>

      {/* Search Input */}
      <div className="px-6 mb-6">
        <div className="relative w-full shadow-sm rounded-lg overflow-hidden border border-slate-200 bg-white">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="w-4 h-4 text-[#305C76]" />
          </div>
          <input 
            type="text" 
            placeholder="Search Topics..." 
            className="w-full pl-9 pr-4 py-2.5 text-sm text-slate-700 bg-transparent border-0 outline-none focus:ring-0 placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>

      {/* Journeys List */}
      <div className="px-6 space-y-3">
        {journeys.map((journey, idx) => (
          <Link href={`/paths/${journey.title.toLowerCase().replace(/\s+/g, '-')}`} key={idx} className="block">
            <div className="flex justify-between items-center p-3.5 bg-white rounded-xl border border-slate-100 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.1)] cursor-pointer group">
              
              {/* Left Content */}
              <div className="flex-1 pr-3">
                <div className="flex items-center text-[#4A6B82] mb-1.5 gap-1.5 opacity-90">
                  <img src="/calendar.svg" alt="Calendar" className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-bold tracking-wide">7 days</span>
                </div>
                <h3 className="font-bold text-slate-800 text-[15px] mb-1.5 leading-tight tracking-[0.01em]">{journey.title}</h3>
                <p className="text-[11px] text-slate-500 leading-[1.3] pr-2 opacity-90">
                  Grow in understanding God&apos;s character through these curated paths
                </p>
              </div>
              
              {/* Right Thumbnail */}
              <div className="w-[86px] h-[86px] shrink-0 bg-[rgba(232, 232, 232, 1) rounded-lg flex items-center justify-center overflow-hidden transform group-hover:scale-[1.02] transition-transform">
                 <img src={journey.image.src} alt={journey.title} className="w-[85%] h-[85%] object-contain mix-blend-multiply" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      <BottomNav activeTab="paths" />
    </div>
  );
}
