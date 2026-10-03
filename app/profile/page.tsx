"use client";

import AppPage from "@/components/layout/AppPage";
import BottomNav from "@/components/shared/BottomNav";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import Loader from "@/components/ui/loader";
import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { ChevronRight, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const profileMenuItems = [
  {
    id: "personal-information",
    label: "Personal Information",
    description: "Edit your personal details.",
    href: "/profile/personal-information",
  },
  // { id: "manage-password", label: "Manage Password", description: "Manage your account password", href: "/profile/manage-password" },
  {
    id: "log-out",
    label: "Log Out",
    description: "Sign out of your account.",
    href: "/logout",
  },
] as const;

export default function ProfilePage() {
  const router = useRouter();
  const { signOut } = useAuthActions();
  const me = useQuery(api.users.me);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleConfirmLogout = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      router.push("/auth");
    } catch (error) {
      console.error("Failed to sign out:", error);
      setIsSigningOut(false);
    }
  };

  if (me === undefined)
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <Loader />
      </div>
    );

  const firstName = me?.firstName?.trim() ?? "";
  const lastName = me?.lastName?.trim() ?? "";
  const fullName = `${firstName} ${lastName}`.trim() || "Lampstand Pilgrim";
  const initials =
    [firstName, lastName]
      .filter(Boolean)
      .map((name) => name[0]?.toUpperCase())
      .join("") || "LP";

  return (
    <AppPage className="pb-36 sm:border-x sm:border-slate-200">
      <main className="px-page pt-12">
        <header>
          <h1 className="text-section font-semibold leading-xl text-primary-deep">
            Profile
          </h1>
          <p className="mt-2 max-w-md text-base leading-relaxed text-text-body">
            Manage your Lampstand Profile from here.
          </p>
        </header>

        <section
          className="mt-10 flex items-center gap-4"
          aria-label="Account details"
        >
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-md font-semibold text-white">
            {initials.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-md font-semibold leading-relaxed text-primary-deep">
              {fullName}
            </h2>
            <p className="mt-1 flex items-center gap-2 truncate text-caption leading-relaxed text-primary">
              <Mail className="size-4 shrink-0" strokeWidth={1.5} />
              {me?.email || "No email linked"}
            </p>
          </div>
        </section>

        <nav
          className="mt-12 border-t border-border-subtle"
          aria-label="Profile settings"
        >
          {profileMenuItems.map((item) => (
            <button
              key={item.id}
              id={item.id}
              type="button"
              onClick={() =>
                item.href === "/logout"
                  ? setShowLogoutModal(true)
                  : router.push(item.href)
              }
              className="group flex min-h-24 w-full items-center justify-between gap-4 border-b border-border-subtle px-3 py-6 text-left transition-colors hover:bg-primary-pale/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>
                <span className="block text-md font-semibold leading-relaxed text-primary-deep">
                  {item.label}
                </span>
                <span className="mt-2 block text-base leading-relaxed text-text-body">
                  {item.description}
                </span>
              </span>
              <ChevronRight
                className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1"
                strokeWidth={2}
              />
            </button>
          ))}
        </nav>
      </main>

      <ConfirmationModal
        isOpen={showLogoutModal}
        message={
          isSigningOut ? "Logging out..." : "Are you sure you want to log out?"
        }
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
        idPrefix="logout"
      />
      <BottomNav activeTab="profile" />
    </AppPage>
  );
}
