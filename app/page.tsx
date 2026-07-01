"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import PhoneInput from "@/components/ui/PhoneInput";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import Loader from "@/components/ui/loader";

// Must match AUTH_DEV_BYPASS_CODE set in your Convex env.
// Run once: npx convex env set AUTH_DEV_BYPASS_CODE 0000
const DEV_BYPASS_CODE = "0000";

const Page = () => {
  const router = useRouter();
  const { signIn } = useAuthActions();
  const cleanupDevBypassCodes = useMutation(api.users.cleanupDevBypassCodes);

  const [email, setEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [code, setCode] = useState(["", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ── Resend cooldown ────────────────────────────────────────────────────────
  // Tracks seconds remaining before the user can request another OTP.
  // Starts at 60 after each successful send, counts down to 0.
  const [resendCooldown, setResendCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCooldown = () => {
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    setResendCooldown(60);
    cooldownRef.current = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          cooldownRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value && !/^[0-9]+$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value.substring(value.length - 1);
    setCode(newCode);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // ── Auto-submit when all 4 digits are filled ──────────────────────────
    // Use the locally built newCode array to avoid stale closure issues.
    const completed = [...newCode];
    if (completed.every((d) => d !== "")) {
      // Brief delay so the last digit visually appears before submitting
      setTimeout(() => handleVerifyOTPWithCode(completed.join("")), 100);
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

  // Dev-only: uses the email in the input but skips waiting for a real OTP.
  // The backend always returns DEV_BYPASS_CODE when AUTH_DEV_BYPASS_CODE is set,
  // so we can send and immediately verify in one click.
  const handleDevLogin = async () => {
    if (process.env.NODE_ENV !== "development") {
      return;
    }
    if (!email) {
      setError("Enter your email address first, then click Dev Login.");
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      await cleanupDevBypassCodes();
    } catch (e) {
      console.warn("Bypass code cleanup failed", e);
    }

    // ── Step 1: Send OTP — retry up to 3× because the first attempt can fail
    // with 400 when the CSRF/session state is stale after a Convex dev-server
    // restart. The retry lets the client refresh its auth state automatically,
    // mirroring what users do manually in the normal flow.
    let step1Ok = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const formData = new FormData();
        formData.set("email", email);
        await signIn("resend-otp", formData);
        step1Ok = true;
        break;
      } catch {
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
    }

    if (!step1Ok) {
      setError(
        `Dev login failed (OTP send after 3 attempts). ` +
        `Make sure you ran: npx convex env set AUTH_DEV_BYPASS_CODE ${DEV_BYPASS_CODE}`
      );
      setIsLoading(false);
      return;
    }

    // Brief pause so the token write propagates before we verify
    await new Promise((r) => setTimeout(r, 600));

    // ── Step 2: Immediately verify with the known bypass code ───────────────
    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("code", DEV_BYPASS_CODE);
      await signIn("resend-otp", formData);
      router.push("/onboarding");
    } catch {
      setError(
        `Dev login step 2 failed (OTP verify). ` +
        `Check that AUTH_DEV_BYPASS_CODE=${DEV_BYPASS_CODE} is set in Convex.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Step 1 → Send OTP
  // Retries up to 3× automatically to silently recover from stale CSRF tokens
  // that occur after a Convex dev-server restart. In production the first
  // attempt always succeeds so no extra latency is added there.
  const handleSendOTP = async () => {
    setError(null);
    setIsLoading(true);
    let sent = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const formData = new FormData();
        formData.set("email", email);
        await signIn("resend-otp", formData);
        sent = true;
        break;
      } catch {
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 600));
        }
      }
    }
    if (sent) {
      setCurrentStep(2);
      startCooldown();
    } else {
      setError("Failed to send code. Please try again.");
    }
    setIsLoading(false);
  };

  // Step 2 → Verify OTP
  // Accepts an explicit code string so auto-submit can pass the value directly
  // without relying on the state update settling first.
  // /onboarding checks hasCompletedOnboarding and routes to /dashboard for returning users.
  const handleVerifyOTPWithCode = async (codeString: string) => {
    setError(null);
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      formData.set("code", codeString);
      await signIn("resend-otp", formData);
      router.push("/onboarding");
    } catch {
      setError("Invalid or expired code. Please try again.");
      // Clear inputs so the user can re-enter cleanly
      setCode(["", "", "", ""]);
      setTimeout(() => inputRefs.current[0]?.focus(), 50);
    } finally {
      setIsLoading(false);
    }
  };

  // Convenience wrapper used by the manual "Continue" button
  const handleVerifyOTP = () => handleVerifyOTPWithCode(code.join(""));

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
                <h1 className="text-2xl font-bold text-[#335E78] mt-10">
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

              {/* ── Dev-only quick login ──────────────────────────────── */}
              {process.env.NODE_ENV === "development" && (
                <div className="mt-6 rounded-xl border border-dashed border-amber-300 bg-amber-50 px-4 py-3">
                  <p className="text-xs font-semibold text-amber-700 mb-2">
                    ⚡ Dev Mode — bypasses OTP email
                  </p>
                  <button
                    onClick={handleDevLogin}
                    disabled={isLoading || !email}
                    className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-500 active:scale-[0.98] text-white font-bold text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Dev Login (one click)
                  </button>
                  <p className="text-[10px] text-amber-600 mt-1.5 text-center">
                    Enter your email above · code auto-fills {DEV_BYPASS_CODE}
                  </p>
                </div>
              )}

              {/* <div className="flex items-center gap-2 mt-6">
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
              </button> */}

              {/* <div className="text-[#535353] text-lg mt-auto pt-10 mb-8 text-center">
                By clicking &apos;continue&apos;, you agree to our{" "}
                <span className="underline text-[#464646]">
                  terms and conditions
                </span>{" "}
                and{" "}
                <span className="underline text-[#464646]">privacy policy</span>
              </div> */}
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

              {/* ── Resend with cooldown ──────────────────────────────── */}
              <div className="gap-2 text-center mt-20">
                <p>Didn&apos;t receive a code?</p>
                {resendCooldown > 0 ? (
                  <p className="text-slate-400 text-sm mt-1">
                    Resend available in{" "}
                    <span className="font-bold text-[#335E78]">
                      {resendCooldown}s
                    </span>
                  </p>
                ) : (
                  <button
                    className="text-[#335E78] cursor-pointer font-bold"
                    onClick={handleSendOTP}
                  >
                    Resend code
                  </button>
                )}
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

