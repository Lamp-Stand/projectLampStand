"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { Id } from "@/convex/_generated/dataModel";

export default function SupportPage() {
  const router = useRouter();
  const params = useParams();
  const pathId = params.id as string;

  const [selectedOneTimePreset, setSelectedOneTimePreset] = useState<number | null>(15);
  const [customOneTimeAmount, setCustomOneTimeAmount] = useState<string>("");

  const [selectedMonthlyTier, setSelectedMonthlyTier] = useState<string | null>("monthly_7");
  const [customMonthlyAmount, setCustomMonthlyAmount] = useState<string>("");

  const [isInitializing, setIsInitializing] = useState(false);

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
    setIsInitializing(true);
    try {
      let finalAmount = selectedOneTimePreset;
      if (finalAmount === null) {
        finalAmount = parseFloat(customOneTimeAmount);
      }

      if (isNaN(finalAmount as number) || (finalAmount as number) <= 0) {
        alert("Please select a preset amount or enter a valid custom amount.");
        setIsInitializing(false);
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
      setIsInitializing(false);
    }
  };

  const handleMonthlySubmit = async () => {
    if (!selectedMonthlyTier) {
      alert("Please select a monthly tier first.");
      return;
    }
    setIsInitializing(true);
    try {
      const { checkoutUrl } = await initializeMonthly({
        tierKey: selectedMonthlyTier,
        triggerContext: "post_debrief",
        returnUrl: `${window.location.origin}/my-journey/${pathId}`,
      });

      window.location.href = checkoutUrl;
    } catch (error) {
      alert(error instanceof Error ? error.message : String(error));
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans bg-[#FDFDFD]">
      <header className="flex items-center px-6 pt-12 pb-4">
        <div
          onClick={() => router.back()}
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </div>
        <span className="text-[11px] font-bold tracking-[0.1em] text-slate-400 uppercase">SUPPORT</span>
      </header>

      <div className="px-6 mb-8">
        <h2 className="text-[#2A5975] font-bold text-[26px] mb-3 leading-tight">
          Support the Mission
        </h2>
        <p className="text-[13.5px] text-slate-500 leading-relaxed tracking-[0.01em]">
          Lampstand is free right now because we believe formation should be accessible to every believer. We're a small team building something we believe matters deeply. If this journey has been meaningful to you, consider supporting what we're building.
        </p>
      </div>

      <div className="px-6 space-y-8">
        {/* 1.) One-Time Gift */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-[16px] text-slate-800">1.) One-Time Gift</h3>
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
                  className={`py-3.5 rounded-xl font-bold border text-sm transition-all duration-200 ${
                    isSelected
                      ? "border-[#335E78] bg-[#EEF4F8] text-[#335E78] ring-2 ring-[#335E78]/10"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  ${amount}
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Give Another Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400 font-medium text-sm">$</span>
              <input
                type="number"
                placeholder="Enter Amount"
                value={customOneTimeAmount}
                onChange={(e) => {
                  setCustomOneTimeAmount(e.target.value);
                  setSelectedOneTimePreset(null);
                }}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#335E78] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <button
            onClick={handleOneTimeSubmit}
            disabled={isInitializing}
            className="w-full bg-[#335E78] hover:bg-[#2A5975] text-white font-semibold py-3.5 rounded-xl transition-all active:scale-[0.99] disabled:opacity-50 text-sm"
          >
            {isInitializing ? "Preparing..." : "Give with Card"}
          </button>
        </div>

        {/* 2.) Monthly Support */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
          <div>
            <h3 className="font-bold text-[16px] text-slate-800">2.) Monthly Support</h3>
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
                  className={`py-3 px-1.5 rounded-xl border flex flex-col items-center justify-center transition-all duration-200 ${
                    isSelected
                      ? "border-[#335E78] bg-[#EEF4F8] text-[#335E78] ring-2 ring-[#335E78]/10"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <span className="font-bold text-sm">{tier.label}</span>
                  <span className="text-[8.5px] font-bold text-slate-400 mt-0.5 tracking-wider uppercase">
                    {tier.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Give Another Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-slate-400 font-medium text-sm">$</span>
              <input
                type="number"
                placeholder="Enter Amount"
                value={customMonthlyAmount}
                onChange={(e) => {
                  setCustomMonthlyAmount(e.target.value);
                  setSelectedMonthlyTier(null);
                }}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-8 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#335E78] focus:bg-white transition-colors"
              />
            </div>
            {customMonthlyAmount && (
              <p className="text-[10px] text-amber-600 font-medium">
                Note: Custom monthly amounts will be redirected to our suggested $7 plan. For specific values, please select a preset tier above.
              </p>
            )}
          </div>

          <button
            onClick={async () => {
              if (customMonthlyAmount) {
                // Route custom amount to suggested tier to work with static payment plans
                await handleMonthly(selectedMonthlyTier || "monthly_7");
              } else {
                await handleMonthlySubmit();
              }
            }}
            disabled={isInitializing}
            className="w-full bg-[#335E78] hover:bg-[#2A5975] text-white font-semibold py-3.5 rounded-xl transition-all active:scale-[0.99] disabled:opacity-50 text-sm"
          >
            {isInitializing ? "Preparing..." : "Give with Card"}
          </button>
        </div>

        <div className="pt-4 flex flex-col items-center space-y-4">
          <p className="text-[11px] text-slate-400 text-center px-4 leading-normal">
            ** No pressure. Every amount helps. You can also skip and come back to this anytime.
          </p>

          <button
            onClick={handleMaybeLater}
            className="w-full max-w-xs border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold py-3 rounded-xl transition-colors text-sm bg-white text-center shadow-sm"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
