"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useAction, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";

const EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  NGN: 1600.0, // ₦1,600 per $1
  GBP: 0.79,   // £0.79 per $1
  EUR: 0.93,   // €0.93 per $1
  CAD: 1.37,   // C$1.37 per $1
  AUD: 1.50,   // A$1.50 per $1
  JPY: 161.0,  // ¥161 per $1
};

const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: "$",
  NGN: "₦",
  GBP: "£",
  EUR: "€",
  CAD: "C$",
  AUD: "A$",
  JPY: "¥",
};

export default function SupportPage() {
  const router = useRouter();
  const params = useParams();
  const pathId = params.id as string;

  const [currency, setCurrency] = useState<string>("USD");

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

  const handleCurrencyChange = (newCurrency: string) => {
    setCurrency(newCurrency);
    setSelectedOneTimePreset(null);
    setCustomOneTimeAmount("");
    setSelectedMonthlyTier(null);
    setCustomMonthlyAmount("");
  };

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

      let amountMinor = 0;
      if (currency === "NGN") {
        amountMinor = Math.floor((finalAmount as number) * 100);
      } else {
        // Convert USD to target currency equivalent
        const rate = EXCHANGE_RATES[currency] || 1.0;
        const convertedAmount = (finalAmount as number) * rate;
        amountMinor = Math.floor(convertedAmount * 100);
      }

      const { checkoutUrl } = await initializeOneTime({
        currency,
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
    let tier = tierOverride || selectedMonthlyTier;
    if (!tier) {
      alert("Please select a monthly tier first.");
      return;
    }

    // Map USD tier keys to NGN tier keys if NGN is selected
    if (currency === "NGN") {
      if (tier === "monthly_3") tier = "monthly_ngn_3";
      if (tier === "monthly_7") tier = "monthly_ngn_7";
      if (tier === "monthly_15") tier = "monthly_ngn_15";
    } else {
      // If any other currency (e.g. GBP, EUR, JPY), fall back to standard USD plans
      if (tier === "monthly_ngn_3") tier = "monthly_3";
      if (tier === "monthly_ngn_7") tier = "monthly_7";
      if (tier === "monthly_ngn_15") tier = "monthly_15";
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

  const getOneTimeButtonLabel = () => {
    let finalAmount = selectedOneTimePreset;
    if (finalAmount === null) {
      finalAmount = parseFloat(customOneTimeAmount);
    }

    if (!finalAmount || isNaN(finalAmount) || finalAmount <= 0) {
      return "Give with Card";
    }

    if (currency === "USD") {
      return `Give $${finalAmount.toFixed(2)}`;
    }

    if (currency === "NGN") {
      return `Give ₦${finalAmount.toLocaleString()}`;
    }

    const rate = EXCHANGE_RATES[currency] || 1.0;
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    const converted = finalAmount * rate;
    const formattedConverted = currency === "JPY"
      ? Math.round(converted).toLocaleString()
      : converted.toFixed(2);

    return `Give $${finalAmount.toFixed(2)} (approx. ${symbol}${formattedConverted})`;
  };

  const getMonthlyButtonLabel = () => {
    const tier = selectedMonthlyTier;
    if (!tier) {
      if (customMonthlyAmount && !isNaN(parseFloat(customMonthlyAmount))) {
        const suggestedTier = currency === "NGN" ? "₦5,000 / month" : "$7 / month";
        return `Subscribe to ${suggestedTier}`;
      }
      return "Give Monthly";
    }

    let usdAmount = 7;
    if (tier.includes("3")) usdAmount = 3;
    if (tier.includes("15")) usdAmount = 15;

    if (currency === "USD") {
      return `Subscribe for $${usdAmount} / month`;
    }

    if (currency === "NGN") {
      const ngnAmount = usdAmount === 3 ? "2,500" : usdAmount === 7 ? "5,000" : "10,000";
      return `Subscribe for ₦${ngnAmount} / month`;
    }

    const rate = EXCHANGE_RATES[currency] || 1.0;
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    const converted = usdAmount * rate;
    const formattedConverted = currency === "JPY"
      ? Math.round(converted).toLocaleString()
      : converted.toFixed(2);

    return `Subscribe for $${usdAmount}/mo (approx. ${symbol}${formattedConverted}/mo)`;
  };

  return (
    <div className="w-full max-w-md mx-auto min-h-screen text-slate-800 px-6 pt-10 pb-20 relative overflow-x-hidden font-sans bg-white">
      {/* Back Arrow */}
      <header className="mb-6">
        <div
          onClick={() => router.back()}
          className="text-primary-active hover:scale-105 active:scale-95 transition-transform flex-shrink-0 cursor-pointer inline-block"
        >
          <ArrowLeft className="w-6 h-6 stroke-[2.5]" />
        </div>
      </header>

      {/* Main Header Content */}
      <div className="mb-8">
        <div className="flex items-center gap-1.5 mb-2.5">
          <Image src="/support-logo.svg" width={12} height={12} alt="Support Logo" />
          <span className="text-xs font-bold tracking-[0.1em] text-primary-muted uppercase">SUPPORT</span>
        </div>
        <h1 className="text-display-large font-bold text-text-support-heading mb-3 leading-tight">
          Support the Mission
        </h1>
        <p className="text-caption-wide text-text-support leading-relaxed">
          Lampstand is free right now because we believe formation should be accessible to every believer. We&apos;re a small team building something we believe matters deeply. If this journey has been meaningful to you, consider supporting what we&apos;re building.
        </p>
      </div>

      {/* Currency Selector */}
      <div className="mb-6 bg-slate-50 border border-slate-200 p-3 rounded-lg flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">Pay In Your Local Currency:</span>
        <select
          value={currency}
          onChange={(e) => handleCurrencyChange(e.target.value)}
          className="bg-white border border-slate-200 rounded-md px-3 py-1.5 text-xs font-bold text-primary focus:outline-none"
        >
          <option value="USD">USD ($)</option>
          <option value="NGN">NGN (₦)</option>
          <option value="GBP">GBP (£)</option>
          <option value="EUR">EUR (€)</option>
          <option value="CAD">CAD (C$)</option>
          <option value="AUD">AUD (A$)</option>
          <option value="JPY">JPY (¥)</option>
        </select>
      </div>

      <div className="space-y-8">
        {/* 1.) One-Time Gift */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-md text-primary">1.) One-Time Gift</h3>
            <p className="text-xs text-slate-500 mt-0.5">A simple way to support the mission</p>
          </div>

          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {(currency === "NGN" ? [3000, 7000, 15000] : [5, 15, 30]).map((amount) => {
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
                      ? "border-primary bg-primary-pale text-primary"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600 bg-white"
                  }`}
                >
                  {currency === "NGN" ? `₦${amount.toLocaleString()}` : `$${amount}`}
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-text-support">
              Give Another Amount ({currency === "NGN" ? "₦" : "$"})
            </label>
            <input
              type="number"
              placeholder={currency === "NGN" ? "Enter Amount (₦)" : "Enter Amount ($)"}
              value={customOneTimeAmount}
              onChange={(e) => {
                setCustomOneTimeAmount(e.target.value);
                setSelectedOneTimePreset(null);
              }}
              className="w-full bg-white border border-slate-200 rounded-md px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-primary transition-colors placeholder:text-slate-400"
            />
          </div>

          <button
            onClick={handleOneTimeSubmit}
            disabled={isOneTimeInitializing}
            className="w-full bg-primary hover:bg-primary-action-hover text-white font-semibold py-3.5 rounded-md transition-colors disabled:opacity-50 text-sm"
          >
            {isOneTimeInitializing ? "Preparing..." : getOneTimeButtonLabel()}
          </button>
        </div>

        {/* 2.) Monthly Support */}
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-md text-primary">2.) Monthly Support</h3>
            <p className="text-xs text-slate-500 mt-0.5">Help us build and maintain the vision.</p>
          </div>

          {currency !== "USD" && currency !== "NGN" && (
            <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded border border-slate-100">
              * Note: Recurring monthly support is billed in USD and automatically converted by your bank.
            </p>
          )}

          {/* Preset Buttons */}
          <div className="grid grid-cols-3 gap-3">
            {(currency === "NGN"
              ? [
                  { label: "₦2,500", sub: "PER MONTH", key: "monthly_ngn_3" },
                  { label: "₦5,000", sub: "PER MONTH", key: "monthly_ngn_7" },
                  { label: "₦10,000", sub: "PER MONTH", key: "monthly_ngn_15" },
                ]
              : [
                  { label: "$3", sub: "PER MONTH", key: "monthly_3" },
                  { label: "$7", sub: "PER MONTH", key: "monthly_7" },
                  { label: "$15", sub: "PER MONTH", key: "monthly_15" },
                ]
            ).map((tier) => {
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
                      ? "border-primary bg-primary-pale text-primary"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600 bg-white"
                  }`}
                >
                  <span className="font-bold text-sm">{tier.label}</span>
                  <span className="text-micro font-bold text-slate-400 mt-0.5 tracking-wider uppercase">
                    {tier.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Input */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-text-support">
              Give Another Amount ({currency === "NGN" ? "₦" : "$"})
            </label>
            <input
              type="number"
              placeholder={currency === "NGN" ? "Enter Amount (₦)" : "Enter Amount ($)"}
              value={customMonthlyAmount}
              onChange={(e) => {
                setCustomMonthlyAmount(e.target.value);
                setSelectedMonthlyTier(null);
              }}
              className="w-full bg-white border border-slate-200 rounded-md px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-primary transition-colors placeholder:text-slate-400"
            />
            {customMonthlyAmount && (
              <p className="text-2xs text-amber-600 font-medium">
                Note: Custom monthly amounts will be redirected to our suggested {currency === "NGN" ? "₦5,000" : "$7"} plan. For specific values, please select a preset tier above.
              </p>
            )}
          </div>

          <button
            onClick={async () => {
              if (customMonthlyAmount) {
                await handleMonthlySubmit(currency === "NGN" ? "monthly_ngn_7" : "monthly_7");
              } else {
                await handleMonthlySubmit();
              }
            }}
            disabled={isMonthlyInitializing}
            className="w-full bg-primary hover:bg-primary-action-hover text-white font-semibold py-3.5 rounded-md transition-colors disabled:opacity-50 text-sm"
          >
            {isMonthlyInitializing ? "Preparing..." : getMonthlyButtonLabel()}
          </button>
        </div>

        {/* Footer Disclaimer & Maybe Later */}
        <div className="pt-4 space-y-4">
          <p className="text-sm text-text-support leading-normal text-left">
            ** No pressure. Every amount helps. You can also skip and come back to this anytime.
          </p>

          <button
            onClick={handleMaybeLater}
            className="w-full border border-primary text-primary hover:bg-slate-50 py-3.5 rounded-md transition-colors text-sm bg-white text-center"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
