"use client";

import AppPage from "@/components/layout/AppPage";
import BottomNav from "@/components/shared/BottomNav";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import Input from "@/components/ui/input";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ManagePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const isFormValid = Boolean(currentPassword && newPassword.length >= 8 && newPassword === confirmPassword);

  return (
    <AppPage className="pb-36 sm:border-x sm:border-slate-200">
      <main className="px-page pt-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="-ml-2 flex size-12 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary-pale focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          aria-label="Go back"
        >
          <ArrowLeft className="size-6" strokeWidth={2} />
        </button>

        <header className="mt-8">
          <h1 className="text-section font-semibold leading-xl text-primary-deep">Manage Password</h1>
          <p className="mt-2 text-base leading-relaxed text-text-body">Manage your account password</p>
        </header>

        <form
          className="mt-12 flex flex-col gap-8"
          onSubmit={(event) => {
            event.preventDefault();
            setShowSaveModal(true);
          }}
        >
          <Input containerClassName="" label="Current Password" placeholder="Enter your Password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          <Input containerClassName="" label="Create New Password" placeholder="At least 8 Characters" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          <Input containerClassName="" label="Re-enter New Password" placeholder="Re-enter your Password" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
          <button
            type="submit"
            disabled={!isFormValid}
            className="mt-8 min-h-14 w-full rounded-lg bg-primary px-4 py-3 text-md font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-muted"
          >
            Save Changes
          </button>
        </form>
      </main>

      <ConfirmationModal
        isOpen={showSaveModal}
        message="Are you sure you want to save these changes?"
        onConfirm={() => {
          setShowSaveModal(false);
          router.push("/profile");
        }}
        onCancel={() => setShowSaveModal(false)}
        idPrefix="manage-password"
      />
      <BottomNav activeTab="profile" />
    </AppPage>
  );
}
