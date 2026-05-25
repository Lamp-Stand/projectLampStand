"use client"

import BottomNav from '@/components/shared/BottomNav'
import { ArrowLeft, ChevronRight } from "lucide-react";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';

const profileMenuItems = [
  {
    id: "personal-information",
    label: "Personal Information",
    description: "Edit your personal details.",
    href: "/profile/personal-information",
  },
  {
    id: "manage-password",
    label: "Manage Password",
    description: "Manage your account password",
    href: "/profile/manage-password",
  },
  {
    id: "log-out",
    label: "Log Out",
    description: "Sign out of your account.",
    href: "/logout",
  },
];

const page = () => {
  const router = useRouter();
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleItemClick = (href: string) => {
    if (href === "/logout") {
      setShowLogoutModal(true);
    } else if (href === "/profile/personal-information") {
      router.push(href);
    } else if (href === "/profile/manage-password") {
      router.push(href);
    } else {
      router.push(href);
    }
  };

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    router.push("/");
  };

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <button
          onClick={() => router.back()}
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
        >
          <ArrowLeft className="w-10 h-10" />
        </button>
      </header>
      <div className='ml-8 mt-10'>
        <h1 className="text-2xl font-semibold text-[#2A5975]">
          Profile
        </h1>
        <p className="text-[17px] text-[#535353]">Manage your Lampstand Profile from here.</p>
      </div>

      {/* Profile Menu Items */}
      <div className="mt-8 px-6">
        <div className="divide-y divide-[#535353] border-b border-[#535353]">
          {profileMenuItems.map((item) => (
            <button
              key={item.id}
              id={item.id}
              onClick={() => handleItemClick(item.href)}
              className={`${isActive(item.href) ? "bg-gray-50" : ""} w-full flex items-center justify-between py-4 text-left group`}
            >
              <div>
                <p className="text-[19px] text-[#535353] pt-2">
                  {item.label}
                </p>
                <p className="text-[14px] text-[#535353] mt-0.5">{item.description}</p>
              </div>
              <ChevronRight className="w-6 h-6 stroke-[2px] text-[#335E78] flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        isOpen={showLogoutModal}
        message="Are you sure you want to log out?"
        onConfirm={handleConfirmLogout}
        onCancel={() => setShowLogoutModal(false)}
        idPrefix="logout"
      />

      <BottomNav activeTab="profile" />
    </div>
  )
}

export default page