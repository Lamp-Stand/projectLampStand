import React from 'react';
import { Bell, Play } from 'lucide-react';
import BottomNav from '../../components/BottomNav';
import sailboatImg from '../../public/sailboat.png';
import frame1 from '../../public/spotlight1.png';
import frame2 from '../../public/spotlight2.png';
import bookImg from '../../public/book-with-leaf.png';
import crownImg from '../../public/crown-with-torch.png';

export default function Dashboard() {
  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen bg-[#FDFDFD] text-slate-800 pb-20 relative overflow-x-hidden font-sans">
      <style dangerouslySetInnerHTML={{
        __html: `
          html, body { max-width: 100%; overflow-x: hidden; }
          .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `
      }} />

      {/* Header */}
      <header className="flex justify-between items-center px-6 pt-12 pb-6">
        <div className="flex items-center gap-3">
          <img 
            src="https://i.pravatar.cc/150?u=a042581f4e29026704d" 
            alt="Profile" 
            className="w-12 h-12 rounded-full object-cover shadow-sm bg-slate-200" 
          />
          <div>
            <p className="text-sm text-slate-500 font-medium">Hi, there</p>
            <h1 className="text-xl font-bold text-[#2A5975]">Welcome Back</h1>
          </div>
        </div>
        <button className="relative p-2 rounded-full hover:bg-slate-100 transition-colors">
          <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#FDFDFD]"></span>
          <Bell className="w-6 h-6 text-[#2A5975]" />
        </button>
      </header>

      {/* Active Path Banner */}
      <div className="px-6 mb-8">
        <div 
          className="relative rounded-xl bg-[#9BB8C5] flex flex-col justify-end shadow-md group bg-cover bg-[center_top] bg-no-repeat overflow-hidden"
          style={{ backgroundImage: `url(${sailboatImg.src})`, minHeight: '260px' }}
        >
          {/* Spacer to push overlay down */}
          <div className="flex-1" />
          {/* Card overlay */}
          <div className="relative z-10 bg-white mx-3 mb-3 p-5 rounded-xl shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-[#2A5975] bg-[#E3F0F8] px-2 py-1 rounded">ACTIVE PATH</span>
              <span className="text-sm font-semibold text-[#2A5975]">Day 2 of 7</span>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full mb-3 overflow-hidden">
              <div className="w-[30%] h-full bg-[#305C76] rounded-full"></div>
            </div>
            <p className="text-sm text-slate-500 mb-5">You&apos;re making great progress this week</p>
            
            <button className="w-full py-3.5 bg-[#305C76] text-white text-sm font-semibold rounded-lg shadow hover:bg-[#1E4B65] active:scale-[0.98] transition-all">
              Continue
            </button>
          </div>
        </div>
      </div>

      {/* Spotlight Section */}
      <div className="mb-8 px-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Spotlight</h2>
        <div className="flex overflow-x-auto pb-4 space-x-4 hide-scrollbar snap-x snap-mandatory">
          {/* Spotlight Card 1 */}
          <div className="shrink-0 w-64 h-36 rounded-xl bg-[#345d77] p-6 flex flex-col justify-between relative overflow-hidden shadow-sm snap-start group cursor-pointer">
            <div className="absolute right-0 bottom-0 w-[100%] h-full flex items-end justify-end">
               <img src={frame1.src} alt="Thumbnail" className="w-[100%] h-[100%] object-cover" />
            </div>
          </div>
          
          {/* Spotlight Card 2 */}
          <div className="shrink-0 w-64 h-36 rounded-xl bg-[#496E87] p-4 flex flex-col justify-between relative overflow-hidden shadow-sm snap-start group cursor-pointer">
            {/* Person Face placeholder 2 */}
            <div className="absolute right-0 bottom-0 w-[100%] h-full flex items-end justify-end">
               <img src={frame2.src} alt="Thumbnail" className="w-[100%] h-[100%] object-cover" />
            </div>
          </div>
        </div>
      </div>

      {/* Recommended for you */}
      <div className="mb-24 px-6">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Recommended For You</h2>
        <div className="flex overflow-x-auto pb-4 space-x-4 hide-scrollbar snap-x snap-mandatory">
          {/* Card 1 */}
          <div className="group cursor-pointer shrink-0 w-50 snap-start">
            <div className="bg-[rgba(212,221,228,1)] aspect-square rounded-xl mb-3 flex items-center justify-center relative overflow-hidden shadow-sm transition-shadow group-hover:shadow-md">
              {/* Book illustration */}
              <div className="relative w-full h-full flex items-center justify-center transform group-hover:scale-105 transition-transform">
                 <img src={bookImg.src} alt="The Way of Wisdom" className="w-full h-full object-contain p-3" />
              </div>
            </div>
            <h3 className="font-bold text-[18px] mb-1 leading-tight">The Way of Wisdom</h3>
            <p className="text-[13px]">7 Sessions</p>
          </div>
          
          {/* Card 2 */}
          <div className="group cursor-pointer shrink-0 w-50 snap-start">
            <div className="bg-[rgba(212,221,228,1)] aspect-square rounded-xl mb-3 flex flex-col items-center justify-center relative overflow-hidden shadow-sm transition-shadow group-hover:shadow-md">
              {/* Crown illustration */}
              <div className="relative w-full h-full flex items-center justify-center transform group-hover:scale-105 transition-transform">
                 <img src={crownImg.src} alt="Living Out Your Calling" className="w-full h-full object-contain p-4" />
              </div>
            </div>
            <h3 className="font-bold text-[15px] mb-1 leading-tight">Living Out Your Calling</h3>
            <p className="text-[13px]">7 Sessions</p>
          </div>

          {/* Card 3 */}
          <div className="group cursor-pointer shrink-0 w-50 snap-start">
            <div className="bg-[rgba(212,221,228,1)] aspect-square rounded-xl mb-3 flex flex-col items-center justify-center relative overflow-hidden shadow-sm transition-shadow group-hover:shadow-md">
              {/* Sailboat illustration */}
              <div className="relative w-full h-full flex items-center justify-center transform group-hover:scale-105 transition-transform">
                 <img src={sailboatImg.src} alt="Faithfulness In Waiting" className="w-full h-full object-cover" />
              </div>
            </div>
            <h3 className="font-bold text-[15px] mb-1 leading-tight">Faithfulness In Waiting</h3>
            <p className="text-[13px]">7 Sessions</p>
          </div>
        </div>
      </div>

      <BottomNav activeTab="home" />
    </div>
  );
}