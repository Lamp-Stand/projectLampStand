
import Link from "next/link";

interface BottomNavProps {
  activeTab: "home" | "paths" | "journey" | "profile";
}

export default function BottomNav({ activeTab }: BottomNavProps) {
  const navItems = [
    { id: "home", label: "Home", href: "/dashboard", icon: "/home-icon.svg" },
    { id: "paths", label: "Paths", href: "/paths", icon: "/path.svg" },
    { id: "journey", label: "My Journey", href: "/my-journey", icon: "/journey.svg" },
    { id: "profile", label: "Profile", href: "/profile", icon: "/profile-icon.svg" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-screen-md mx-auto bg-white border-t border-slate-200 shadow-[0_-4px_12px_-4px_rgba(0,0,0,0.05)] flex justify-around items-center pt-3 pb-7 z-50">
      {navItems.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <Link
            key={item.id}
            href={item.href}
            className="flex flex-col items-center gap-1.5 min-w-[64px] transition-all active:scale-95 py-5"
          >
            {/* Icon using mask for dynamic coloring */}
            <div 
              className={`w-8 h-8 transition-colors ${isActive ? "bg-[#305C76]" : "bg-[#535353]"}`}
              style={{
                maskImage: `url(${item.icon})`,
                WebkitMaskImage: `url(${item.icon})`,
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
              }}
            />
            <span
              className={`text-[11px] font-bold tracking-tight transition-colors ${
                isActive ? "text-[#305C76]" : "text-[#535353]"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
