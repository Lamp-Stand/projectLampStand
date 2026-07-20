"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";
import * as Flags from "country-flag-icons/react/3x2";

// ── Spiritual Season Options ────────────────────────────────────────────────

const SEASONS = [
  {
    value: "uncertain_future",
    label: "Feeling uncertain about the future",
    icon: "🌫️",
  },
  {
    value: "pressure_stress",
    label: "Living under pressure or stress",
    icon: "⚖️",
  },
  {
    value: "struggling_to_trust",
    label: "Struggling to trust God",
    icon: "🌊",
  },
  {
    value: "waiting",
    label: "Waiting for something that hasn't come",
    icon: "⏳",
  },
  {
    value: "distant_from_god",
    label: "Feeling distant from God",
    icon: "🌑",
  },
  {
    value: "none",
    label: "None of these feel quite right",
    icon: "✦",
  },
] as const;

const Flag = ({ countryCode }: { countryCode: string }) => {
  const FlagComponent = Flags[countryCode.toUpperCase() as keyof typeof Flags];
  return <FlagComponent />;
};

// ── Main Component ──────────────────────────────────────────────────────────

const OnboardingPage = () => {
  const router = useRouter();
  const me = useQuery(api.users.me);
  const updateProfile = useMutation(api.users.updateProfile);
  const completeOnboarding = useMutation(api.users.completeOnboarding);

  // "loading" | "profile" | "season"
  const [step, setStep] = useState<"loading" | "profile" | "season">("loading");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("NG");
  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Route returning users who already completed onboarding to dashboard
  useEffect(() => {
    if (
      process.env.NODE_ENV === "development" &&
      (me === null || me === undefined)
    ) {
      // In local development, bypass auth redirect to allow editing/previewing the UI
      setStep("profile");
      return;
    }

    if (me === undefined) return; // still loading
    if (me === null) {
      router.replace("/"); // not authenticated
      return;
    }
    if (me.hasCompletedOnboarding) {
      router.replace("/dashboard");
      return;
    }
    // Pre-fill profile fields if they were already saved
    if (me.firstName) setFirstName(me.firstName);
    if (me.lastName) setLastName(me.lastName);
    if (me.phoneNumber) setPhoneNumber(me.phoneNumber);
    // Start at profile if name isn't set, otherwise skip to season
    setStep(me.firstName && me.lastName ? "season" : "profile");
  }, [me, router]);

  // Keep `countryCode` in sync with selected country
  useEffect(() => {
    try {
      if (selectedCountry) {
        setCountryCode(`+${getCountryCallingCode(selectedCountry as any)}`);
        // If the phone number already contains the full international prefix,
        // strip it so the input stays as the local number portion.
        const prefix = `+${getCountryCallingCode(selectedCountry as any)}`;
        if (phoneNumber.startsWith(prefix)) {
          setPhoneNumber(phoneNumber.slice(prefix.length));
        }
      }
    } catch (e) {
      // fallback: do nothing
    }
  }, [selectedCountry]);

  // ── Step 1: Profile form ──────────────────────────────────────────────────

  const handleSaveProfile = async () => {
    if (!firstName.trim() || !lastName.trim()) return;
    setError(null);
    setIsLoading(true);
    try {
      if (process.env.NODE_ENV === "development" && me === null) {
        // Dev mode mock bypass
        setStep("season");
        return;
      }
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phoneNumber: `${countryCode}${phoneNumber.trim()}` || undefined,
      });
      setStep("season");
    } catch {
      setError("Couldn't save your profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Spiritual season ──────────────────────────────────────────────

  const handleCompleteOnboarding = async () => {
    if (!selectedSeason) return;
    setError(null);
    setIsLoading(true);
    try {
      if (process.env.NODE_ENV === "development" && me === null) {
        // Dev mode mock bypass
        router.push("/dashboard");
        return;
      }
      await completeOnboarding({ spiritualSeason: selectedSeason });
      router.push("/dashboard");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getCountryCodeFromPhoneNumber = (
    phoneNumber: string,
  ): string | null => {
    const countries = getCountries();
    for (const country of countries) {
      const countryCode = `+${getCountryCallingCode(country)}`;
      if (phoneNumber.startsWith(countryCode)) {
        return countryCode;
      }
    }
    return null;
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const countries = getCountries();
  const regionNames =
    typeof Intl !== "undefined" && (Intl as any).DisplayNames
      ? new (Intl as any).DisplayNames(["en"], { type: "region" })
      : null;

  if (step === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#335E78] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-3xl mx-auto w-full px-7 pt-7 pb-12 min-h-screen flex flex-col">
      {process.env.NODE_ENV === "development" && me === null && (
        <div className="bg-[#EEF4F8] border border-[#335E78]/20 text-[#335E78] px-4 py-2.5 rounded-xl mb-6 flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-1.5">
            🛠️ Dev Preview Mode (Unauthenticated)
          </span>
          <div className="flex gap-4">
            <button
              onClick={() => setStep("profile")}
              className={`underline decoration-dotted cursor-pointer transition-colors ${step === "profile" ? "font-bold text-[#335E78]" : "text-[#535353] hover:text-[#335E78]"}`}
            >
              Step 1: Profile
            </button>
            <button
              onClick={() => setStep("season")}
              className={`underline decoration-dotted cursor-pointer transition-colors ${step === "season" ? "font-bold text-[#335E78]" : "text-[#535353] hover:text-[#335E78]"}`}
            >
              Step 2: Season
            </button>
          </div>
        </div>
      )}
      <Image
        src="/logo.svg"
        alt="logo"
        width={400}
        height={400}
        className="h-15 w-15 -ml-7"
      />

      {/* ── Step 1: Profile ───────────────────────────────────────────────── */}
      {step === "profile" && (
        <div className="pb-10">
          <div>
            <h1 className="text-2xl font-bold text-[#335E78]">
              Complete Your Profile
            </h1>
            <p className="text-[#535353] text-lg mt-2">
              Please fill in the information below to create your account
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div>
              <label className="block text-[#535353] font-semibold mb-1.5">
                First Name
              </label>
              <Input
                placeholder="Enter First Name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[#535353] font-semibold mb-1.5">
                Last Name
              </label>
              <Input
                placeholder="Enter Last Name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div className="border border-[#e5e7eb] rounded-lg flex items-center h-13 focus-within:border-[#335E78]">
              <div className="flex items-center px-3 border-r border-[#e5e7eb]">
                <div className="w-6 h-4 mr-2">
                  <Flag countryCode={selectedCountry || "NG"} />
                </div>

                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="bg-transparent outline-none text-sm appearance-none"
                >
                  {countries.map((c) => (
                    <option key={c} value={c}>
                      {regionNames?.of(c)} (+{getCountryCallingCode(c as any)})
                    </option>
                  ))}
                </select>
              </div>

              <input
                className="flex-1 px-4 h-full outline-none"
                placeholder={countryCode || "+234"}
                type="tel"
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(e.target.value.replace(/\D/g, ""))
                }
              />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="pt-6">
              <Button
                text={isLoading ? "Saving…" : "Continue"}
                isDisabled={!firstName.trim() || !lastName.trim() || isLoading}
                onClick={handleSaveProfile}
                className="w-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Step 2: Spiritual Season ──────────────────────────────────────── */}
      {step === "season" && (
        <div className="pb-10 flex flex-col flex-1">
          <div className="mt-4">
            <h1 className="text-2xl font-bold text-[#335E78]">
              What season are you in right now?
            </h1>
            <p className="text-[#535353] text-lg mt-2">
              This helps us point you toward the formation path that speaks to
              where you actually are.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {SEASONS.map((season) => {
              const isSelected = selectedSeason === season.value;
              return (
                <button
                  key={season.value}
                  onClick={() => setSelectedSeason(season.value)}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-xl border-2 text-left transition-all duration-150 ${
                    isSelected
                      ? "border-[#335E78] bg-[#EEF4F8]"
                      : "border-[#e5e7eb] bg-white hover:border-[#b0ccd9]"
                  }`}
                >
                  <span className="text-2xl">{season.icon}</span>
                  <span
                    className={`text-base font-medium ${
                      isSelected ? "text-[#335E78]" : "text-[#535353]"
                    }`}
                  >
                    {season.label}
                  </span>
                  {isSelected && (
                    <span className="ml-auto text-[#335E78]">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                      >
                        <circle cx="10" cy="10" r="10" fill="#335E78" />
                        <path
                          d="M6 10l3 3 5-5"
                          stroke="white"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

          <div className="mt-auto pt-8">
            <Button
              text={isLoading ? "Starting…" : "Start My Journey"}
              isDisabled={!selectedSeason || isLoading}
              onClick={handleCompleteOnboarding}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default OnboardingPage;
