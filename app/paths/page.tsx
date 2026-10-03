import BottomNav from "../../components/shared/BottomNav";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import CategoriesCard from "@/components/shared/CategoriesCard";
import { CATEGORIES } from "@/lib/constants";
import AppPage from "@/components/layout/AppPage";

const Paths = () => {
  return (
    <AppPage className="pb-24 sm:border-slate-200">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <Link
          href="/"
          className="mr-4 flex-shrink-0 text-primary-active transition-transform hover:scale-105 active:scale-95"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </Link>
        <h1 className="flex-1 pr-10 text-center text-xl font-semibold text-primary-deep">
          Formation Paths
        </h1>
      </header>

      {/* Subtitle */}
      <div className="px-6 mb-5">
        <h2 className="mt-7 mb-5 text-lg font-semibold leading-tight text-primary-deep">
          Available Categories
        </h2>
        <p className="text-caption text-slate-500 leading-snug pr-8 tracking-[0.01em]">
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
    </AppPage>
  );
};

export default Paths;
