"use client"

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import PhoneInput from "@/components/ui/PhoneInput";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import AppPage from "@/components/layout/AppPage";

const PersonalInformationPage = () => {
  const router = useRouter();
  const me = useQuery(api.users.me);
  const updateProfile = useMutation(api.users.updateProfile);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (me) {
      setFirstName(me.firstName || "");
      setLastName(me.lastName || "");
      setPhone(me.phoneNumber || "");
    }
  }, [me]);

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleConfirmSave = async () => {
    setShowSaveModal(false);
    setIsSaving(true);
    try {
      await updateProfile({
        firstName,
        lastName,
        phoneNumber: phone || undefined,
      });
      router.push("/profile");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to save profile changes.");
    } finally {
      setIsSaving(false);
    }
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
          Personal Information
        </h1>
        <p className="text-compact text-text-body mt-1">Edit your personal details</p>
      </div>

      {/* Form */}
      <div className="px-6 flex flex-col gap-1">
        <Input
          label="First Name"
          placeholder="John"
          type="text"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <Input
          label="Last Name"
          placeholder="Doe"
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />

        <PhoneInput
          id="phone-number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {/* Save Button */}
        <div className="mt-16">
          <Button
            text={isSaving ? "Saving..." : "Save Changes"}
            isDisabled={!firstName || !lastName || !phone || isSaving}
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
        idPrefix="save-changes"
      />
    </AppPage>
  );
};

export default PersonalInformationPage;
