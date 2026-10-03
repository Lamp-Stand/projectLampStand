import Link from "next/link";

interface BottomNavProps {
  activeTab: "home" | "paths" | "journey" | "profile";
}

export default function BottomNav({ activeTab }: BottomNavProps) {
  const navItems = [
    { id: "home", label: "Home", href: "/", icon: "/home-icon.svg" },
    { id: "paths", label: "Paths", href: "/paths", icon: "/path.svg" },
    {
      id: "journey",
      label: "My Journey",
      href: "/my-journey",
      icon: "/journey.svg",
    },
    {
      id: "profile",
      label: "Profile",
      href: "/profile",
      icon: "/profile-icon.svg",
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 mx-auto flex max-w-app items-center justify-around border-t border-slate-200 bg-surface pb-7 pt-3 shadow-bottom-nav">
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
              className={`h-8 w-8 transition-colors ${isActive ? "bg-primary-active" : "bg-text-body"}`}
              style={{
                maskImage: `url(${item.icon})`,
                WebkitMaskImage: `url(${item.icon})`,
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
                maskSize: "contain",
                WebkitMaskSize: "contain",
              }}
            />
            <span
              className={`text-xs font-bold tracking-tight transition-colors ${
                isActive ? "text-primary-active" : "text-text-body"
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
