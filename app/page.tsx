"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import Loader from "@/components/ui/loader";

const Page = () => {
  const router = useRouter();
  const { signIn } = useAuthActions();

  const [email, setEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [code, setCode] = useState(["", "", "", ""]);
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

  // Step 2 → Verify OTP then go to onboarding
  // /onboarding checks hasCompletedOnboarding and routes to /dashboard for returning users
  const handleVerifyOTP = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("code", code.join(""));
      await signIn("resend-otp", formData);
      router.push("/onboarding");
    } catch (err) {
      setError("Invalid or expired code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading ? (
        <div className="w-full h-screen">
          <Loader />
        </div>
      ) : (
        <div className="max-w-md md:max-w-3xl mx-auto w-full px-7 pt-7 pb-12 min-h-screen flex flex-col">
          <Image
            src="/logo.svg"
            alt="logo"
            width={400}
            height={400}
            className="h-12 w-12 mt-10 mb-10"
          />

          {/* ── Step 1: Email ────────────────────────────────────────── */}
          {currentStep === 1 && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-[#335E78]">
                  Welcome to Lampstand!
                </h1>
                <p className="text-[#535353] text-lg">
                  Your formation journey starts here.
                </p>
              </div>

              <div className="mt-10 flex flex-col gap-5">
                <Input
                  label="Email Address"
                  placeholder="Enter your email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                {error && <p className="text-red-500 text-sm">{error}</p>}
              </div>

              <div className="mt-6">
                <Button
                  text="Continue"
                  isDisabled={!email || isLoading}
                  onClick={handleSendOTP}
                  className="w-full"
                />
              </div>

              <div className="flex items-center gap-2 mt-6">
                <div className="w-full h-px bg-[#535353]" />
                <p className="text-[#535353] text-lg">OR</p>
                <div className="w-full h-px bg-[#535353]" />
              </div>

              <button className="flex items-center justify-center gap-2 border border-[#D8D8D8] rounded-md px-2 py-4 w-full h-12 mt-4">
                <Image
                  src="/google.svg"
                  alt="google"
                  width={400}
                  height={400}
                  className="h-6 w-6"
                />
                <p>Continue with Google</p>
              </button>

              <div className="text-[#535353] text-lg mt-auto pt-10 mb-8 text-center">
                By clicking 'continue', you agree to our{" "}
                <span className="underline text-[#464646]">
                  terms and conditions
                </span>{" "}
                and{" "}
                <span className="underline text-[#464646]">privacy policy</span>
              </div>
            </>
          )}

          {/* ── Step 2: OTP ──────────────────────────────────────────── */}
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
                <p>Didn&apos;t receive a code?</p>
                <button
                  className="text-[#335E78] cursor-pointer font-bold"
                  onClick={handleSendOTP}
                >
                  Resend code
                </button>
              </div>

              <div className="mt-auto pt-10 mb-8">
                <Button
                  text="Continue"
                  isDisabled={code.some((digit) => !digit) || isLoading}
                  onClick={handleVerifyOTP}
                  className="w-full"
                />
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default Page;
