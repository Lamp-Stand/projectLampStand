"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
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
          `Make sure you ran: npx convex env set AUTH_DEV_BYPASS_CODE ${DEV_BYPASS_CODE}`,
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
          `Check that AUTH_DEV_BYPASS_CODE=${DEV_BYPASS_CODE} is set in Convex.`,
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

  // Step 1 → Google OAuth Sign-In
  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading(true);
    try {
      const res = await signIn("google", { redirectTo: "/onboarding" });
      if (res && typeof res === "object" && "redirect" in res && res.redirect) {
        window.location.href = (res.redirect as URL | string).toString();
      }
    } catch (err) {
      console.error("Google sign-in error:", err);
      setError("Failed to initiate Google Sign-In. Please try again.");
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

          {/* ── Step 1: Email & OAuth ────────────────────────────────── */}
          {currentStep === 1 && (
            <>
              <div>
                <h1 className="text-2xl font-bold text-primary mt-10">
                  Welcome to Lampstand!
                </h1>
                <p className="text-text-body text-lg">
                  Your formation journey starts here.
                </p>
              </div>

              {/* ── Google Sign-In ────────────────────────────────────── */}
              <div className="mt-8 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors shadow-sm cursor-pointer"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Continue with Google
                </button>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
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
                  <p className="text-2xs text-amber-600 mt-1.5 text-center">
                    Enter your email above · code auto-fills {DEV_BYPASS_CODE}
                  </p>
                </div>
              )}
            </>
          )}

          {/* ── Step 2: OTP ──────────────────────────────────────────── */}
          {currentStep === 2 && (
            <>
              <div className="mt-8">
                <h1 className="text-2xl font-bold text-primary">
                  Verification Code
                </h1>
                <p className="text-text-body text-lg mt-2">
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
                    className="w-16 h-16 border-b-[3px] border-text-body bg-transparent text-center text-3xl font-bold text-primary outline-none focus:border-primary transition-colors"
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
                    <span className="font-bold text-primary">
                      {resendCooldown}s
                    </span>
                  </p>
                ) : (
                  <button
                    className="text-primary cursor-pointer font-bold"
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
