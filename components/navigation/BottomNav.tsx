"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    activeIcon: "/icons/nav/home-active.svg",
    inactiveIcon: "/icons/nav/home-inactive.svg",
  },
  {
    href: "/paths",
    label: "Paths",
    activeIcon: "/icons/nav/paths-active.svg",
    inactiveIcon: "/icons/nav/paths-inactive.svg",
  },
  {
    href: "/my-journey",
    label: "My Journey",
    activeIcon: "/icons/nav/journey-active.svg",
    inactiveIcon: "/icons/nav/journey-inactive.svg",
  },
  {
    href: "/profile",
    label: "Profile",
    activeIcon: "/icons/nav/profile-active.svg",
    inactiveIcon: "/icons/nav/profile-inactive.svg",
  },
] as const;

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-surface shadow-nav"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex h-[63px] items-center justify-around px-3.5 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ href, label, activeIcon, inactiveIcon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);

          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                className="flex flex-col items-center gap-0.5 py-1.5 px-1 min-h-[44px] justify-center"
              >
                <Image
                  src={active ? activeIcon : inactiveIcon}
                  alt=""
                  width={24}
                  height={24}
                  aria-hidden="true"
                />
                <span
                  className={`font-display text-sm font-medium leading-relaxed ${
                    active ? "text-primary" : "text-text-body"
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
