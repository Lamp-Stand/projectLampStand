"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";

export default function SupportPage() {
  const router = useRouter();
  const params = useParams();
  const pathId = params.id as string;

  // By default, no preset amount buttons are active/selected.
  const [selectedOneTimePreset, setSelectedOneTimePreset] = useState<number | null>(null);
  const [customOneTimeAmount, setCustomOneTimeAmount] = useState<string>("");

  const [selectedMonthlyTier, setSelectedMonthlyTier] = useState<string | null>(null);
  const [customMonthlyAmount, setCustomMonthlyAmount] = useState<string>("");

  const [isOneTimeInitializing, setIsOneTimeInitializing] = useState(false);
  const [isMonthlyInitializing, setIsMonthlyInitializing] = useState(false);

  const initializeOneTime = useAction(api.donations.initializeOneTimeDonation);
  const initializeMonthly = useAction(api.donations.initializeMonthlyDonation);
  const recordSkip = useMutation(api.donations.recordDonationSkip);

  const handleMaybeLater = async () => {
    await recordSkip({
      triggerContext: "post_debrief",
      pathId: pathId as Id<"paths">,
    });
    router.push("/");
  };

  const handleOneTimeSubmit = async () => {
    setIsOneTimeInitializing(true);
    try {
      let finalAmount = selectedOneTimePreset;
      if (finalAmount === null) {
        finalAmount = parseFloat(customOneTimeAmount);
      }

      if (isNaN(finalAmount as number) || (finalAmount as number) <= 0) {
        alert("Please select a preset amount or enter a valid custom amount.");
        setIsOneTimeInitializing(false);
        return;
      }

      const amountMinor = Math.floor((finalAmount as number) * 100);

      const { checkoutUrl } = await initializeOneTime({
        currency: "USD",
        amountMinor,
        triggerContext: "post_debrief",
        returnUrl: `${window.location.origin}/my-journey/${pathId}`,
      });

      window.location.href = checkoutUrl;
    } catch (error) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setIsOneTimeInitializing(false);
    }
  };

  const handleMonthlySubmit = async (tierOverride?: string) => {
    const tier = tierOverride || selectedMonthlyTier;
    if (!tier) {
      alert("Please select a monthly tier first.");
      return;
    }
    setIsMonthlyInitializing(true);
    try {
      const { checkoutUrl } = await initializeMonthly({
        tierKey: tier,
        triggerContext: "post_debrief",
        returnUrl: `${window.location.origin}/my-journey/${pathId}`,
      });

      window.location.href = checkoutUrl;
    } catch (error) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setIsMonthlyInitializing(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen text-slate-800 px-6 pt-10 pb-20 relative overflow-x-hidden font-sans bg-white">
      {/* Back Arrow */}
      <header className="mb-6">
        <div
          onClick={() => router.back()}
          className="text-[#305C76] hover:scale-105 active:scale-95 transition-transform flex-shrink-0 cursor-pointer inline-block"
        >
          <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
        </div>
      </header>

      {/* Main Header Content */}
      <div className="mb-8">
        <div className="flex items-center gap-1.5 mb-2.5">
          <Image src="/support-logo.svg" width={12} height={12} alt="Support Logo" />
          <span className="text-[11px] font-bold tracking-[0.1em] text-[#92ADBE] uppercase">SUPPORT</span>
        </div>
        <h1 className="text-[26px] font-bold text-[#1E3F57] mb-3 leading-tight">
          Support the Mission
        </h1>
        <p className="text-[13.5px] text-[#5A7181] leading-relaxed">
          Lampstand is free right now because we believe formation should be accessible to every believer. We're a small team building something we believe matters deeply. If this journey has been meaningful to you, consider supporting what we're building.
        </p>
      </div>

      <div className="space-y-8">
        {/* 1.) One-Time Gift */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-[16px] text-[#335E78]">1.) One-Time Gift</h3>
            <p className="text-xs text-slate-500 mt-0.5">A simple way to support the mission</p>
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {[5, 15, 30].map((amount) => {
              const isSelected = selectedOneTimePreset === amount;
              return (
                <button
                  key={amount}
                  onClick={() => {
                    setSelectedOneTimePreset(amount);
                    setCustomOneTimeAmount("");
                  }}
                  className={`py-3.5 rounded-md font-semibold border text-sm transition-all duration-200 ${
                    isSelected
                      ? "border-[#335E78] bg-[#EEF4F8] text-[#335E78]"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600 bg-white"
                  }`}
                >
                  ${amount}
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#5A7181]">
              Give Another Amount
            </label>
            <input
              type="number"
              placeholder="Enter Amount"
              value={customOneTimeAmount}
              onChange={(e) => {
                setCustomOneTimeAmount(e.target.value);
                setSelectedOneTimePreset(null);
              }}
              className="w-full bg-white border border-slate-200 rounded-md px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#335E78] transition-colors placeholder:text-slate-400"
            />
          </div>

          <button
            onClick={handleOneTimeSubmit}
            disabled={isOneTimeInitializing}
            className="w-full bg-[#335E78] hover:bg-[#2C526A] text-white font-semibold py-3.5 rounded-md transition-colors disabled:opacity-50 text-sm"
          >
            {isOneTimeInitializing ? "Preparing..." : "Give with Card"}
          </button>
        </div>

        {/* 2.) Monthly Support */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-[16px] text-[#335E78]">2.) Monthly Support</h3>
            <p className="text-xs text-slate-500 mt-0.5">Help us build and maintain the vision.</p>
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "$3", sub: "PER MONTH", key: "monthly_3" },
              { label: "$7", sub: "PER MONTH", key: "monthly_7" },
              { label: "$15", sub: "PER MONTH", key: "monthly_15" },
            ].map((tier) => {
              const isSelected = selectedMonthlyTier === tier.key;
              return (
                <button
                  key={tier.key}
                  onClick={() => {
                    setSelectedMonthlyTier(tier.key);
                    setCustomMonthlyAmount("");
                  }}
                  className={`py-3 px-1.5 rounded-md border flex flex-col items-center justify-center transition-all duration-200 ${
                    isSelected
                      ? "border-[#335E78] bg-[#EEF4F8] text-[#335E78]"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600 bg-white"
                  }`}
                >
                  <span className="font-bold text-sm">{tier.label}</span>
                  <span className="text-[8px] font-bold text-slate-400 mt-0.5 tracking-wider uppercase">
                    {tier.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-[#5A7181]">
              Give Another Amount
            </label>
            <input
              type="number"
              placeholder="Enter Amount"
              value={customMonthlyAmount}
              onChange={(e) => {
                setCustomMonthlyAmount(e.target.value);
                setSelectedMonthlyTier(null);
              }}
              className="w-full bg-white border border-slate-200 rounded-md px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#335E78] transition-colors placeholder:text-slate-400"
            />
            {customMonthlyAmount && (
              <p className="text-[10px] text-amber-600 font-medium">
                Note: Custom monthly amounts will be redirected to our suggested $7 plan. For specific values, please select a preset tier above.
              </p>
            )}
          </div>

          <button
            onClick={async () => {
              if (customMonthlyAmount) {
                await handleMonthlySubmit("monthly_7");
              } else {
                await handleMonthlySubmit();
              }
            }}
            disabled={isMonthlyInitializing}
            className="w-full bg-[#335E78] hover:bg-[#2C526A] text-white font-semibold py-3.5 rounded-md transition-colors disabled:opacity-50 text-sm"
          >
            {isMonthlyInitializing ? "Preparing..." : "Give with Card"}
          </button>
        </div>

        {/* Footer Disclaimer & Maybe Later */}
        <div className="pt-4 space-y-4">
          <p className="text-[12px] text-[#5A7181] leading-normal text-left">
            ** No pressure. Every amount helps. You can also skip and come back to this anytime.
          </p>

          <button
            onClick={handleMaybeLater}
            className="w-full border border-[#335E78] text-[#335E78] hover:bg-slate-50 py-3.5 rounded-md transition-colors text-sm bg-white text-center"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
