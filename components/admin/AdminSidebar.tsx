"use client";

import {
  ArrowLeft,
  LayoutDashboard,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-20 shrink-0 flex-col overflow-y-auto border-r border-[#E5E9EC] bg-white px-3 py-5 lg:w-60 lg:px-4">
      <div className="border-b border-[#EEF1F3] px-2 pb-6">
        <Image
          src="/logo.svg"
          alt="Lampstand"
          width={48}
          height={48}
          className="h-10 w-10"
        />
        <p className="mt-2 text-xs text-[#828282]">Admin workspace</p>
      </div>

      <nav aria-label="Admin navigation" className="mt-8 space-y-2">
        {navigation.map(({ label, href, icon: Icon }) => {
          const isActive =
            href === "/admin"
              ? pathname === href
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors lg:justify-start ${
                isActive
                  ? "bg-[#E7F6FF] text-[#335E78]"
                  : "text-[#6C7780] hover:bg-[#F5F8FA] hover:text-[#335E78]"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              <span className="hidden lg:inline">{label}</span>
              <span className="sr-only lg:hidden">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[#EEF1F3] pt-5">
        <Link
          href="/"
          className="flex items-center justify-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#6C7780] transition-colors hover:bg-[#F5F8FA] hover:text-[#335E78] lg:justify-start"
        >
          <ArrowLeft size={19} strokeWidth={1.8} aria-hidden="true" />
          <span className="hidden lg:inline">Back to app</span>
          <span className="sr-only lg:hidden">Back to app</span>
        </Link>
      </div>
    </aside>
  );
}
