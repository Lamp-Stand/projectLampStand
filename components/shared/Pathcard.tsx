import Image from "next/image";

interface pathCardProps {
  title: string;
  image: string;
  description: string;
  duration: string;
}

const Pathcard = ({ title, image, description, duration }: pathCardProps) => {
  return (
    <div className="flex cursor-pointer items-center justify-between rounded-sm border border-slate-100 bg-white p-3.5 shadow-card-subtle transition-shadow hover:shadow-card-hover group">
      {/* Left Content */}
      <div className="flex-1 pr-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-text-path-meta opacity-90">
          <Image
            src="/calendar.svg"
            alt="Calendar"
            width={85}
            height={85}
            className="w-3.5 h-3.5"
          />
          <span className="text-xs font-bold tracking-wide">
            {duration}
          </span>
        </div>
        <h3 className="font-bold text-slate-800 text-compact mb-1.5 leading-tight tracking-[0.01em]">
          {title}
        </h3>
        <p className="text-xs text-slate-500 leading-[1.3] pr-2 opacity-90">
          {description}
        </p>
      </div>

      {/* Right Thumbnail */}
      <div className="flex h-[86px] w-[86px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-thumbnail transition-transform group-hover:scale-[1.02]">
        <Image
          src={image}
          alt={title}
          width={85}
          height={85}
          className="w-[85%] h-[85%] object-contain mix-blend-multiply"
        />
      </div>
    </div>
  );
};

export default Pathcard;
