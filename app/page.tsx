"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

const Page = () => {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const updateProfile = useMutation(api.users.updateProfile);

  const [email, setEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [code, setCode] = useState(["", "", "", ""]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleCodeChange = (index: number, value: string) => {
    if (value && !/^[0-9]+$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.substring(value.length - 1);
    setCode(newCode);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Step 1 → Send OTP
  const handleSendOTP = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      await signIn("resend-otp", formData);
      setCurrentStep(2);
    } catch (err) {
      setError("Failed to send code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2 → Verify OTP (Convex Auth handles redirect via middleware after success)
  const handleVerifyOTP = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("code", code.join(""));
      await signIn("resend-otp", formData);
      // On success, Convex Auth sets the session cookie.
      // Move to profile step before redirecting.
      setCurrentStep(3);
    } catch (err) {
      setError("Invalid or expired code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 3 → Save profile then go to dashboard
  const handleSubmit = async () => {
    if (!firstName || !lastName) return;
    setError(null);
    setIsLoading(true);
    try {
      await updateProfile({
        firstName,
        lastName,
        phoneNumber: phoneNumber || undefined,
      });
      router.push("/dashboard");
    } catch (err) {
      setError("Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md md:max-w-3xl mx-auto w-full px-7 pt-7 pb-12 min-h-screen flex flex-col">
      <Image
        src="/logo.svg"
        alt="logo"
        width={400}
        height={400}
        className="h-30 w-30 -ml-7"
      />

      {/* ── Step 1: Email ─────────────────────────────────────── */}
      {currentStep === 1 && (
        <>
          <div>
            <h1 className="text-2xl font-bold text-[#335E78]">
              Create Your Account
            </h1>
            <p className="text-[#535353] text-lg">
              Enter your email address to create your <br /> account
            </p>
          </div>

          <div className="mt-10 space-y-6">
            <Input
              placeholder="Enter Address "
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button
              text={isLoading ? "Sending…" : "Continue"}
              isDisabled={!email || isLoading}
              onClick={handleSendOTP}
            />

            <div className="flex items-center gap-2">
              <div className="w-full h-px bg-[#535353]"></div>
              <p className="text-[#535353] text-lg">OR</p>
              <div className="w-full h-px bg-[#535353]"></div>
            </div>

            <button className="flex items-center justify-center gap-2 border border-[#D8D8D8] rounded-md px-2 py-4 w-full h-12">
              <Image
                src="/google.svg"
                alt="google"
                width={400}
                height={400}
                className="h-6 w-6"
              />
              <p>Continue with Google</p>
            </button>
          </div>

          <div className="text-[#535353] text-lg mt-auto pt-10 mb-8 text-center">
            By clicking &apos;continue&apos;, you agree to our{" "}
            <span className="underline text-[#464646]">
              terms and conditions
            </span>{" "}
            and <span className="underline text-[#464646]">privacy policy</span>
          </div>
        </>
      )}

      {/* ── Step 2: OTP ───────────────────────────────────────── */}
      {currentStep === 2 && (
        <>
          <div className="mt-8">
            <h1 className="text-2xl font-bold text-[#335E78]">
              Verification Code
            </h1>
            <p className="text-[#535353] text-lg mt-2">
              Enter the 4-digit code we sent to {email || "your email"}
            </p>
          </div>

          <div className="flex gap-4 mt-8 justify-center">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                className="w-16 h-16 border-b-[3px] border-[#535353] bg-transparent text-center text-3xl font-bold text-[#335E78] outline-none focus:border-[#335E78] transition-colors"
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
              />
            ))}
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center mt-4">{error}</p>
          )}

          <div className="gap-2 text-center mt-20">
            <p>Didn&apos;t receive a code? </p>
            <button
              className="text-[#335E78] cursor-pointer font-bold"
              onClick={handleSendOTP}
            >
              Resend code
            </button>
          </div>

          <div className="mt-auto pt-10 mb-8">
            <Button
              text={isLoading ? "Verifying…" : "Continue"}
              isDisabled={code.some((digit) => !digit) || isLoading}
              onClick={handleVerifyOTP}
            />
          </div>
        </>
      )}

      {/* ── Step 3: Profile ───────────────────────────────────── */}
      {currentStep === 3 && (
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

            <div>
              <label className="block text-[#535353] font-semibold mb-1.5">
                Email
              </label>
              <Input
                placeholder="Enter Email Address"
                value={email}
                type="email"
                disabled
                onChange={() => {}}
              />
            </div>

            <div>
              <label className="block text-[#535353] font-semibold mb-1.5">
                Phone Number (optional)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
                  <div className="flex w-4.5 h-3 rounded-sm overflow-hidden">
                    <div className="w-1/3 bg-[#008751] h-full"></div>
                    <div className="w-1/3 bg-white h-full"></div>
                    <div className="w-1/3 bg-[#008751] h-full"></div>
                  </div>
                  <svg
                    width="10"
                    height="6"
                    viewBox="0 0 10 6"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1 1L5 5L9 1"
                      stroke="#535353"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <input
                  className="w-full h-13 pl-15 pr-4 border border-[#e5e7eb] rounded-lg outline-none focus:border-[#335E78] transition-colors"
                  placeholder="+234"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="pt-6">
              <Button
                text={isLoading ? "Saving…" : "Continue"}
                isDisabled={!firstName || !lastName || isLoading}
                onClick={handleSubmit}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Page;
