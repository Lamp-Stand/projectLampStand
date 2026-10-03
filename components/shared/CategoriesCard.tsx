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
    <div className="mx-4 overflow-hidden rounded-sm border border-border-card bg-surface transition-all hover:shadow-md">
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <div className="relative h-18 w-18 flex-shrink-0 overflow-hidden rounded-md bg-surface-thumbnail-dark">
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover opacity-80"
            />
          </div>

          <div className="flex flex-col">
            <h2 className="text-card font-bold leading-tight text-text-journey-heading">
              {title}
            </h2>
            <p className="text-slate-500 text-base mt-1 font-medium">
              {amount} formation paths
            </p>
          </div>
        </div>

        <Link href={`/paths/${id}`}>
          <Button
            text="View paths"
            className="h-fit whitespace-nowrap rounded-sm border-none bg-primary-active px-5 py-2.5 text-base shadow-sm transition-transform active:scale-95"
          />
        </Link>
      </div>

      <div className="border-t border-border-card px-6 py-2">
        <p className="text-xs uppercase tracking-[0.08em] text-text-journey-heading">
          {available
            ? "NOW AVAILABLE - START YOUR JOURNEY"
            : "COMING SOON - CHECK BACK LATER"}
        </p>
      </div>
    </div>
  );
};

export default CategoriesCard;
