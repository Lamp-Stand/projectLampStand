"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useQuery(api.users.me);

  const isLoading = user === undefined;
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      router.replace("/");
    }
  }, [isAdmin, isLoading, router]);

  if (isLoading || !isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F9FA] px-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <div
            className="h-9 w-9 animate-spin rounded-full border-2 border-[#D9E4EA] border-t-[#335E78]"
            role="status"
            aria-label="Checking admin access"
          />
          <p className="text-sm text-[#6C7780]">Checking admin access...</p>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F7F9FA] text-[#464646]">
      <AdminSidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto min-h-screen w-full max-w-[1200px] px-5 py-6 sm:px-8 lg:px-10 lg:py-9">
          {children}
        </div>
      </main>
    </div>
  );
}
