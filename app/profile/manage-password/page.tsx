"use client"

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppPage from "@/components/layout/AppPage";

const ManagePasswordPage = () => {
  const router = useRouter();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);

  const isFormValid = currentPassword && newPassword && confirmPassword;

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleConfirmSave = () => {
    setShowSaveModal(false);
    // TODO: wire up to your API
    console.log({ currentPassword, newPassword, confirmPassword });
    router.push("/profile")
  };

  return (
    <AppPage backgroundClassName="bg-page-muted" className="pb-24">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <button
          onClick={() => router.back()}
          className="text-primary-active mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
        >
          <ArrowLeft className="w-8 h-8" />
        </button>
      </header>

      {/* Title */}
      <div className="px-6 mt-4 mb-8">
        <h1 className="text-section font-semibold text-primary-deep">
          Manage Password
        </h1>
        <p className="text-compact text-text-body mt-1">Manage your account password</p>
        <p className="text-xs text-amber-600 mt-2 bg-amber-50 p-2.5 rounded-lg border border-amber-100 leading-normal">
          Note: Lampstand uses secure passwordless email OTP verification for login. Passwords are simulated for testing.
        </p>
      </div>

      {/* Form */}
      <div className="px-6 flex flex-col gap-1">
        <Input
          label="Current Password"
          placeholder="Enter your password"
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
        <Input
          label="Create New Password"
          placeholder="At least 8 Characters"
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Input
          label="Re-enter New Password"
          placeholder="Re-enter your password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        {/* Save Button */}
        <div className="mt-16">
          <Button
            text="Save Changes"
            isDisabled={!isFormValid}
            onClick={handleSave}
            className="w-full py-4 text-md"
          />
        </div>
      </div>

      {/* Save Confirmation Modal */}
      <ConfirmationModal
        isOpen={showSaveModal}
        message="Are you sure you want to save these changes?"
        onConfirm={handleConfirmSave}
        onCancel={() => setShowSaveModal(false)}
        idPrefix="manage-password"
      />
    </AppPage>
  );
};

export default ManagePasswordPage;
