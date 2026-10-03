"use client";

import AppPage from "@/components/layout/AppPage";
import BottomNav from "@/components/shared/BottomNav";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import Input from "@/components/ui/input";
import PhoneInput from "@/components/ui/PhoneInput";
import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function PersonalInformationPage() {
  const router = useRouter();
  const me = useQuery(api.users.me);
  const updateProfile = useMutation(api.users.updateProfile);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!me) return;
    setFirstName(me.firstName || "");
    setLastName(me.lastName || "");
    setPhone(me.phoneNumber || "");
  }, [me]);

  const handleConfirmSave = async () => {
    setShowSaveModal(false);
    setIsSaving(true);
    try {
      await updateProfile({ firstName, lastName, phoneNumber: phone || undefined });
      router.push("/profile");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Failed to save profile changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const isValid = Boolean(firstName.trim() && lastName.trim() && phone.trim());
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
          <h1 className="text-section font-semibold leading-xl text-primary-deep">Personal Information</h1>
          <p className="mt-2 text-base leading-relaxed text-text-body">Edit your personal details</p>
        </header>

        <form
          className="mt-12 flex flex-col gap-8"
          onSubmit={(event) => {
            event.preventDefault();
            setShowSaveModal(true);
          }}
        >
          <Input containerClassName="" label="First Name" placeholder="John" type="text" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
          <Input containerClassName="" label="Last Name" placeholder="Doe" type="text" value={lastName} onChange={(event) => setLastName(event.target.value)} />
          <PhoneInput containerClassName="" value={phone} onChange={(event) => setPhone(event.target.value)} />
          <button
            type="submit"
            disabled={!isValid || isSaving}
            className="mt-8 min-h-14 w-full rounded-lg bg-primary px-4 py-3 text-md font-medium text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:bg-muted"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </main>

      <ConfirmationModal isOpen={showSaveModal} message="Are you sure you want to save these changes?" onConfirm={handleConfirmSave} onCancel={() => setShowSaveModal(false)} idPrefix="save-changes" />
      <BottomNav activeTab="profile" />
    </AppPage>
  );
}
