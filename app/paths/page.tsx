import BottomNav from "../../components/shared/BottomNav";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import CategoriesCard from "@/components/shared/CategoriesCard";
import { CATEGORIES } from "@/lib/constants";

const Paths = () => {
  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <Link
          href="/dashboard"
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </Link>
        <h1 className="text-xl font-semibold text-[#2A5975] flex-1 text-center pr-10">
          Formation Paths
        </h1>
      </header>

      {/* Subtitle */}
      <div className="px-6 mb-5">
        <h2 className="text-[#2A5975] font-semibold text-[20px] mb-5 mt-7   leading-tight">
          Available Categories
        </h2>
        <p className="text-[13px] text-slate-500 leading-snug pr-8 tracking-[0.01em]">
          Start your journey by exploring themes around life and purpose.
        </p>
      </div>

      <div className="pt-10">
        {CATEGORIES.map((category) => (
          <CategoriesCard
            key={category.id}
            id={category.id}
            title={category.title}
            image={category.image}
            available={category.available}
            amount={category.amount}
          />
        ))}
      </div>
      <BottomNav activeTab="paths" />
    </div>
  );
};

export default Paths;
