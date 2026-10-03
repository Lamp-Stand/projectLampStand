"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";
import * as Flags from "country-flag-icons/react/3x2";

// ── Spiritual Season Options ────────────────────────────────────────────────

const SEASONS = [
  {
    value: "struggling_to_trust",
    label: "Struggling to trust God",
    icon: "🌊",
  },
] as const;

const COMING_SOON_SEASONS = [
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

// ── Daily Session Time Options ────────────────────────────────────────────

const DAILY_SESSION_TIMES = [
  {
    value: "early_morning",
    label: "Early Morning",
    subtitle: "Before the day begins",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2v2M12 8v2M4.93 10.93l1.41 1.41M17.66 10.93l-1.41 1.41M2 18h2M20 18h2M3 22h18M8 18c0-2.21 1.79-4 4-4s4 1.79 4 4"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="1.5" fill="var(--color-text-body)" />
        <path
          d="M12 5V2M7.05 7.05L4.93 4.93M16.95 7.05l2.12-2.12"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "afternoon",
    label: "Afternoon",
    subtitle: "A midday pause",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="5" fill="var(--color-text-body)" />
        <path
          d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "evening",
    label: "Evening",
    subtitle: "When things slow down",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M18 16c0 4-6 6-10 2s-2-10 2-10"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="4" fill="var(--color-text-body)" />
        <path
          d="M12 2v3M12 19v3M4.22 5.64l2.12 2.12M17.66 16.24l2.12 2.12M2 12h3M19 12h3"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    value: "before_bed",
    label: "Before Bed",
    subtitle: "A quiet close to the day",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path
          d="M20 12.5A7.5 7.5 0 1 1 11.5 5c.822 0 1.623.132 2.377.376A5.502 5.502 0 0 0 20 12.5Z"
          fill="var(--color-text-body)"
          stroke="var(--color-text-body)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

// ── Contact Method Options ─────────────────────────────────────────────────

const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "Whatsapp" },
  { value: "both", label: "Both" },
] as const;

// ── Radio Indicator ──────────────────────────────────────────────────────

const RadioIndicator = ({ selected }: { selected: boolean }) => {
  if (selected) {
    return (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="9" fill="var(--color-primary)" />
        <path
          d="M5.5 9l2.5 2.5 5-5"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="8.5" stroke="var(--color-neutral)" strokeWidth="1" />
    </svg>
  );
};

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

  // "loading" | "profile" | "onboarding"
  const [step, setStep] = useState<"loading" | "profile" | "onboarding">(
    "loading",
  );

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("NG");

  // Build list of supported countries for phone input
  const countryList = getCountries().map((code) => ({
    code,
    callingCode: getCountryCallingCode(code),
  }));

  const [selectedSeason, setSelectedSeason] = useState<string | null>(null);
  const [dailySessionTime, setDailySessionTime] = useState<string | null>("early_morning");
  const [contactMethod, setContactMethod] = useState<string | null>("email");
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
      router.replace("/auth"); // not authenticated
      return;
    }
    if (me.hasCompletedOnboarding) {
      router.replace("/");
      return;
    }
    // Pre-fill profile fields if they were already saved or provided by Google
    if (me.firstName) {
      setFirstName(me.firstName);
    } else if (me.name) {
      const parts = me.name.trim().split(" ");
      setFirstName(parts[0] || "");
      if (parts.length > 1) setLastName(parts.slice(1).join(" "));
    }

    if (me.lastName) setLastName(me.lastName);
    if (me.phoneNumber) setPhoneNumber(me.phoneNumber);
    // Start at profile if name isn't set, otherwise skip to onboarding
    setStep(
      (me.firstName || me.name) && (me.lastName || (me.name && me.name.trim().includes(" ")))
        ? "onboarding"
        : "profile"
    );
  }, [me, router]);

  // Keep `countryCode` in sync with selected country
  useEffect(() => {
    try {
      if (selectedCountry) {
        const prefix = `+${getCountryCallingCode(selectedCountry as CountryCode)}`;
        setCountryCode(prefix);
        // If the phone number already contains the full international prefix,
        // strip it so the input stays as the local number portion.
        setPhoneNumber((prev) =>
          prev.startsWith(prefix) ? prev.slice(prefix.length) : prev
        );
      }
    } catch {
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
        setStep("onboarding");
        return;
      }
      await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });
      setStep("onboarding");
    } catch {
      setError("Couldn't save your profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Step 2: Combined onboarding → complete ───────────────────────────────

  const handleCompleteOnboarding = async () => {
    if (!selectedSeason || !dailySessionTime || !contactMethod) return;
    setError(null);
    setIsLoading(true);
    try {
      if (process.env.NODE_ENV === "development" && me === null) {
        // Dev mode mock bypass
        router.push("/");
        return;
      }
      await completeOnboarding({
        spiritualSeason: selectedSeason,
        studyTimePreference: dailySessionTime ?? undefined,
        contactPreference: contactMethod ?? undefined,
        phoneNumber: phoneNumber ? `${countryCode}${phoneNumber.trim()}` : undefined,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      router.push("/");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const countries = getCountries();
  const regionNames =
    typeof Intl !== "undefined" && "DisplayNames" in Intl
      ? new Intl.DisplayNames(["en"], { type: "region" })
      : null;

  if (step === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-3xl mx-auto w-full px-7 pt-7 pb-12 min-h-screen flex flex-col">
      {process.env.NODE_ENV === "development" && me === null && (
        <div className="bg-primary-pale border border-primary/20 text-primary px-4 py-2.5 rounded-xl mb-6 flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-1.5">
            🛠️ Dev Preview Mode (Unauthenticated)
          </span>
          <div className="flex gap-4">
            <button
              onClick={() => setStep("profile")}
              className={`underline decoration-dotted cursor-pointer transition-colors ${step === "profile" ? "font-bold text-primary" : "text-text-body hover:text-primary"}`}
            >
              Step 1: Profile
            </button>
            <button
              onClick={() => setStep("onboarding")}
              className={`underline decoration-dotted cursor-pointer transition-colors ${step === "onboarding" ? "font-bold text-primary" : "text-text-body hover:text-primary"}`}
            >
              Step 2: Onboarding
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
            <h1 className="text-2xl font-bold text-primary">
              Complete Your Profile
            </h1>
            <p className="text-text-body text-lg mt-2">
              Please fill in the information below to create your account
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div>
              <label className="block text-text-body font-semibold mb-1.5">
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
              <label className="block text-text-body font-semibold mb-1.5">
                Last Name
              </label>
              <Input
                placeholder="Enter Last Name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-text-body font-semibold mb-1.5">
                Phone Number (Optional)
              </label>
              <div className="border border-gray-200 rounded-lg flex items-center h-13 focus-within:border-primary">
                <div className="flex items-center px-3 border-r border-gray-200">
                  <div className="w-6 h-4 mr-2">
                    <Flag countryCode={selectedCountry || "NG"} />
                  </div>
                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value as CountryCode)}
                    className="bg-transparent text-sm text-text-body focus:outline-none cursor-pointer"
                  >
                    {countryList.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} (+{c.callingCode})
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="tel"
                  placeholder="801 234 5678"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2 text-text-body placeholder-gray-400 focus:outline-none bg-transparent"
                />
              </div>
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

      {/* ── Step 2: Combined Onboarding (matching Figma) ──────────────────── */}
      {step === "onboarding" && (
        <div className="pb-10 flex flex-col flex-1">
          {/* ── Section A: Where are you right now? ────────────────────────── */}
          <div>
            <p className="text-base font-semibold text-primary leading-[24px]">
              Where are you right now?
            </p>
            <p className="text-sm font-normal text-text-body leading-snug mt-[6px]">
              Choose the season that feels most true for you today.
            </p>
          </div>

          <div className="mt-[10px] flex flex-col gap-5">
            {SEASONS.map((season) => {
              const isSelected = selectedSeason === season.value;
              return (
                <button
                  key={season.value}
                  onClick={() => setSelectedSeason(season.value)}
                  className={`w-full flex items-center justify-between px-8 py-[8px] h-[40px] rounded-xs border-[0.5px] text-left transition-all duration-150 ${
                    isSelected
                      ? "border-primary bg-primary-pale"
                      : "border-neutral bg-background hover:border-primary-muted"
                  }`}
                >
                  <span className="text-sm font-medium text-primary leading-normal">
                    {season.label}
                  </span>
                  <RadioIndicator selected={isSelected} />
                </button>
              );
            })}

            {/* ── Coming Soon divider ─────────────────────────────────────── */}
            <div className="flex items-center gap-[10px] mt-[8px] mb-[2px]">
              <span className="h-px flex-1 bg-[#e0e0e0]" />
              <span className="text-[11px] font-medium text-[#999999] uppercase tracking-wider">
                Coming Soon
              </span>
              <span className="h-px flex-1 bg-[#e0e0e0]" />
            </div>

            {COMING_SOON_SEASONS.map((season) => (
              <button
                key={season.value}
                disabled
                className="w-full flex items-center justify-between px-[20px] py-[8px] h-[40px] rounded-[4px] border-[0.5px] border-[#e0e0e0] bg-[#f5f5f5] text-left opacity-50 cursor-not-allowed"
              >
                <span className="text-[12px] font-medium text-[#999999] leading-normal">
                  {season.label}
                </span>
                <span className="text-[10px] font-medium text-[#bbbbbb]">
                  soon
                </span>
              </button>
            ))}
          </div>

          {/* ── Section B: Daily session time ──────────────────────────────── */}
          <div className="mt-[17px]">
            <p className="text-base font-semibold text-primary leading-[24px]">
              When would you like to do your daily session?
            </p>
            <p className="text-sm font-normal text-text-body leading-snug mt-[6px]">
              We&apos;ll send you a gentle reminder at this time each day.
            </p>
          </div>

          <div className="mt-[10px] flex flex-col gap-5">
            {DAILY_SESSION_TIMES.map((option) => {
              const isSelected = dailySessionTime === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setDailySessionTime(option.value)}
                  className={`w-full flex items-center justify-between px-8 py-[8px] h-[54px] rounded-xs border-[0.5px] text-left transition-all duration-150 ${
                    isSelected
                      ? "border-primary bg-primary-pale"
                      : "border-neutral bg-background hover:border-primary-muted"
                  }`}
                >
                  <div className="flex items-center gap-[10px]">
                    <div className="size-[24px] shrink-0 flex items-center justify-center">
                      {option.icon}
                    </div>
                    <div className="flex flex-col gap-1 leading-normal">
                      <span className="text-sm font-medium text-primary">
                        {option.label}
                      </span>
                      <span className="text-sm font-normal text-text-body">
                        {option.subtitle}
                      </span>
                    </div>
                  </div>
                  <RadioIndicator selected={isSelected} />
                </button>
              );
            })}
          </div>

          {/* ── Section C: Contact method ──────────────────────────────────── */}
          <div className="mt-[17px]">
            <p className="text-base font-semibold text-primary leading-[24px]">
              How would you like us to keep in touch?
            </p>
            <p className="text-sm font-normal text-text-body leading-snug mt-[6px]">
              We only reach out when it matters — never spam.
            </p>
          </div>

          <div className="mt-[10px] flex flex-col gap-5">
            {CONTACT_METHODS.map((option) => {
              const isSelected = contactMethod === option.value;
              return (
                <button
                  key={option.value}
                  onClick={() => setContactMethod(option.value)}
                  className={`w-full flex items-center justify-between px-8 py-[8px] h-[40px] rounded-xs border-[0.5px] text-left transition-all duration-150 ${
                    isSelected
                      ? "border-primary bg-primary-pale"
                      : "border-neutral bg-background hover:border-primary-muted"
                  }`}
                >
                  <span className="text-sm font-medium text-primary leading-normal">
                    {option.label}
                  </span>
                  <RadioIndicator selected={isSelected} />
                </button>
              );
            })}
          </div>

          {/* Phone Number Field (Step 2, conditionally displayed) */}
          {(contactMethod === "whatsapp" || contactMethod === "both") && (
            <div className="mt-4 transition-all duration-300 ease-in-out">
              <label className="block text-[14px] font-semibold text-[#335e78] mb-1.5">
                Phone Number
              </label>
              <div className="border border-[#e5e7eb] bg-[#fcfcfc] rounded-lg flex items-center h-13 focus-within:border-[#335E78]">
                <div className="flex items-center shrink-0 pl-2.5 pr-1.5 border-r border-[#e5e7eb] gap-1">
                  <div className="w-5 h-3.5 shrink-0">
                    <Flag countryCode={selectedCountry || "NG"} />
                  </div>

                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="bg-transparent outline-none text-sm appearance-none w-[72px] truncate"
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {regionNames?.of(c)} (+{getCountryCallingCode(c as CountryCode)})
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  className="min-w-0 flex-1 px-3 h-full outline-none text-sm"
                  placeholder={countryCode || "+234"}
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) =>
                    setPhoneNumber(e.target.value.replace(/\D/g, ""))
                  }
                />
              </div>
            </div>
          )}

          {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

          <div className="mt-[25px]">
            <Button
              text={isLoading ? "Starting…" : "Start My Journey"}
              isDisabled={
                !selectedSeason ||
                !dailySessionTime ||
                !contactMethod ||
                ((contactMethod === "whatsapp" || contactMethod === "both") && !phoneNumber.trim()) ||
                isLoading
              }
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
