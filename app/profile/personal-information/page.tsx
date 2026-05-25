"use client"

import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import PhoneInput from "@/components/ui/PhoneInput";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const PersonalInformationPage = () => {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);

  const handleSave = () => {
    setShowSaveModal(true);
  };

  const handleConfirmSave = () => {
    setShowSaveModal(false);
    // TODO: wire up to your API
    console.log({ firstName, lastName, phone });
    router.push("/profile")
  };

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen bg-[#F5F5F5] text-slate-800 pb-24 relative font-sans">
      {/* Header */}
      <header className="flex items-center px-6 pt-12 pb-4">
        <button
          onClick={() => router.back()}
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0"
        >
          <ArrowLeft className="w-8 h-8" />
        </button>
      </header>

      {/* Title */}
      <div className="px-6 mt-4 mb-8">
        <h1 className="text-[22px] font-semibold text-[#2A5975]">
          Personal Information
        </h1>
        <p className="text-[15px] text-[#535353] mt-1">Edit your personal details</p>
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
            text="Save Changes"
            isDisabled={!firstName || !lastName || !phone}
            onClick={handleSave}
            className="w-full py-4 text-[16px]"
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
    </div>
  );
};

export default PersonalInformationPage;
