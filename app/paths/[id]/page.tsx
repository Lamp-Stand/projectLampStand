"use client";

import BottomNav from "@/components/shared/BottomNav";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import Pathcard from "@/components/shared/Pathcard";
import { useParams, useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";

const Page = () => {
  const router = useRouter();
  const params = useParams();
  const id = params.id;

  const category = CATEGORIES.find((cat) => cat.id.toString() === id);

  if (!category) {
    return <div>Category not found</div>;
  }

  const journeys = [
    { id: "1", title: "Trust in Uncertainty", image: "/sailboat.png" },
    { id: "2", title: "Healing the Heart", image: "/book-communion.png" },
    { id: "1", title: "Peace in Pressure", image: "/dove.png" },
    { id: "2", title: "The Way of Wisdom", image: "/book-with-leaf.png" },
    { id: "1", title: "Living Out Your Calling", image: "/crown-with-torch.png" },
    { id: "2", title: "Faithfulness in Waiting", image: "/sailboat.png" },
  ];

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <div
          onClick={() => router.back()}
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </div>
      </header>

      {/* Subtitle */}
      <div className="px-6 mb-5">
        <h2 className="text-[#2A5975] font-semibold text-[20px] mb-5 mt-7   leading-tight">
          {category.title}
        </h2>
        <p className="text-[13px] text-slate-500 leading-snug pr-8 tracking-[0.01em]">
          {category.description}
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
          <Link
            href={`/my-journey/${journey.id}`}
            key={idx}
            className="block"
          >
            <Pathcard
              title={journey.title}
              image={journey.image}
              description="Grow in understanding God's character through these curated paths"
              duration="7 days"
            />
          </Link>
        ))}
      </div>

      <BottomNav activeTab="paths" />
    </div>
  );
};

export default Page;
