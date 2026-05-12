import Image from "next/image";
import Button from "../ui/button";
import Link from "next/link";

interface CategoriesCardProps {
  id: string | number;
  title: string;
  image: string;
  available: boolean;
  amount: string;
}

const CategoriesCard = ({
  id,
  title,
  image,
  available,
  amount,
}: CategoriesCardProps) => {
  return (
    <div className="mx-4 border border-[#E8E8E8] rounded-sm bg-white overflow-hidden transition-all hover:shadow-md">
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="relative w-18 h-18 rounded-md overflow-hidden flex-shrink-0 bg-[#222]">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover opacity-80"
            />
          </div>

          <div className="flex flex-col">
            <h2 className="font-bold text-[#1B3B5A] text-[18px] leading-tight">
              {title}
            </h2>
            <p className="text-slate-500 text-[14px] mt-1 font-medium">
              {amount} formation paths
            </p>
          </div>
        </div>

        <Link href={`/paths/${id}`}>
          <Button
            text="View paths"
            className="px-5 py-2.5 h-fit text-[14px]  bg-[#305C76] border-none whitespace-nowrap rounded-sm shadow-sm active:scale-95 transition-transform"
          />
        </Link>
      </div>

      <div className="border-t border-[#E8E8E8]  py-2 px-6">
        <p className="text-[11px]  text-[#1B3B5A] tracking-[0.08em] uppercase">
          {available
            ? "NOW AVAILABLE - START YOUR JOURNEY"
            : "COMING SOON - CHECK BACK LATER"}
        </p>
      </div>
    </div>
  );
};

export default CategoriesCard;
