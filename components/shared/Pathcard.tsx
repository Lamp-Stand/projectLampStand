import Image from "next/image";

interface pathCardProps {
  title: string;
  image: string;
  description: string;
  duration: string;
}

const Pathcard = ({ title, image, description, duration }: pathCardProps) => {
  return (
    <div className="flex justify-between items-center p-3.5 bg-white rounded-sm border border-slate-100 shadow-[0_2px_8px_-4px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.1)] cursor-pointer group">
      {/* Left Content */}
      <div className="flex-1 pr-3">
        <div className="flex items-center text-[#4A6B82] mb-1.5 gap-1.5 opacity-90">
          <Image
            src="/calendar.svg"
            alt="Calendar"
            width={85}
            height={85}
            className="w-3.5 h-3.5"
          />
          <span className="text-[11px] font-bold tracking-wide">
            {duration}
          </span>
        </div>
        <h3 className="font-bold text-slate-800 text-[15px] mb-1.5 leading-tight tracking-[0.01em]">
          {title}
        </h3>
        <p className="text-[11px] text-slate-500 leading-[1.3] pr-2 opacity-90">
          {description}
        </p>
      </div>

      {/* Right Thumbnail */}
      <div className="w-[86px] h-[86px] shrink-0 bg-[rgba(232, 232, 232, 1) rounded-lg flex items-center justify-center overflow-hidden transform group-hover:scale-[1.02] transition-transform">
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
