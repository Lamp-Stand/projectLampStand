"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function StudioLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const access = useQuery(api.studio.myAccess);

  if (access === undefined) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-admin-canvas px-6">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-border-spinner border-t-primary"
          role="status"
          aria-label="Checking Studio access"
        />
      </main>
    );
  }

  if (!access?.canUseStudio) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-admin-canvas px-6">
        <div className="max-w-sm text-center">
          <h1 className="text-xl font-semibold text-text-admin-heading">Studio is for the writing team</h1>
          <p className="mt-2 text-sm text-text-admin-body">
            Your account doesn&apos;t have Studio access yet. Ask a Lampstand admin to add your email.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            Back to app
          </Link>
        </div>
      </main>
    );
  }

  const links = [
    { href: "/studio", label: "My work", active: pathname === "/studio" || /^\/studio\/(?!admin)/.test(pathname) },
    ...(access.isAdmin
      ? [{ href: "/studio/admin", label: "Paths and people", active: pathname.startsWith("/studio/admin") }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-admin-canvas text-text-dark">
      <header className="border-b border-border-admin bg-surface">
        <div className="mx-auto flex w-full max-w-admin items-center gap-6 px-5 py-3 sm:px-8 lg:px-10">
          <Link href="/studio" className="flex items-center gap-3">
            <Image src="/logo.svg" alt="Lampstand" width={36} height={36} className="h-9 w-9" />
            <span className="text-sm font-semibold text-text-admin-heading">Studio</span>
          </Link>
          <nav aria-label="Studio navigation" className="flex flex-1 items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.active ? "page" : undefined}
                className={`rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  link.active
                    ? "bg-primary-light text-primary"
                    : "text-text-admin-body hover:bg-surface-hover hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-sm text-text-admin-body hover:text-primary">
            Back to app
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-admin px-5 py-6 sm:px-8 lg:px-10 lg:py-9">{children}</main>
    </div>
  );
}
