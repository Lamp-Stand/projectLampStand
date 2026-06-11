"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import Script from "next/script";

export default function SupportPage() {
  const router = useRouter();
  const params = useParams();
  const pathId = params.id as string;

  const [countryCode, setCountryCode] = useState<string>("US");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isInitializing, setIsInitializing] = useState(false);

  useEffect(() => {
    // Basic timezone guess for Nigeria
    if (Intl.DateTimeFormat().resolvedOptions().timeZone === "Africa/Lagos") {
      setCountryCode("NG");
    }
  }, []);

  const config = useQuery(api.donations.getDonationConfig, { countryCode });
  const initializeOneTime = useAction(api.donations.initializeOneTimeDonation);
  const initializeMonthly = useAction(api.donations.initializeMonthlyDonation);
  const recordSkip = useMutation(api.donations.recordDonationSkip);

  const handleMaybeLater = async () => {
    await recordSkip({
      triggerContext: "post_debrief", // or profile_tab
      pathId: pathId as any,
    });
    router.push("/");
  };

  const handleOneTime = async () => {
    if (!config) return;
    setIsInitializing(true);
    try {
      let amountNum = parseFloat(customAmount);
      
      if (isNaN(amountNum)) {
         amountNum = config.currency === "NGN" ? 21000 : 15;
      }
      
      const amountMinor = Math.floor(amountNum * 100);
      
      const { checkoutUrl } = await initializeOneTime({
        currency: config.currency,
        amountMinor,
        triggerContext: "post_debrief",
        returnUrl: `${window.location.origin}/my-journey/${pathId}`,
      });

      if ((window as any).LemonSqueezy) {
        (window as any).LemonSqueezy.Url.Open(checkoutUrl);
      } else {
        window.open(checkoutUrl, "_blank");
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsInitializing(false);
    }
  };

  const handleMonthly = async (storeId: string, tierKey: string) => {
    setIsInitializing(true);
    try {
      const { checkoutUrl } = await initializeMonthly({
        storeId,
        tierKey,
        triggerContext: "post_debrief",
        returnUrl: `${window.location.origin}/my-journey/${pathId}`,
      });

      if ((window as any).LemonSqueezy) {
        (window as any).LemonSqueezy.Url.Open(checkoutUrl);
      } else {
        window.open(checkoutUrl, "_blank");
      }
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="w-full max-w-screen-md mx-auto min-h-screen text-slate-800 pb-24 relative overflow-x-hidden font-sans sm:border-slate-200">
      <Script src="https://app.lemonsqueezy.com/js/lemon.js" strategy="lazyOnload" onLoad={() => {
         (window as any).createLemonSqueezy?.();
      }}/>
      <header className="flex items-center px-6 pt-12 pb-4">
        <div
          onClick={() => router.back()}
          className="text-[#305C76] mr-4 hover:scale-105 active:scale-95 transition-transform flex-shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-8 h-8 stroke-[2.5]" />
        </div>
      </header>

      <div className="px-6 mb-5">
        <h2 className="text-[#2A5975] font-semibold text-[24px] mb-3 leading-tight">
          Support Lampstand
        </h2>
        <p className="text-[14px] text-slate-500 leading-snug tracking-[0.01em]">
          Help us continue to build and provide paths of spiritual formation. Your support allows us to reach more people.
        </p>
      </div>

      {!config ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-[#335E78] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="px-6 space-y-8">
          {/* One-Time Gift */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-2">One-Time Gift</h3>
            <p className="text-sm text-slate-500 mb-4">Make a single contribution of any amount.</p>
            
            <div className="flex items-center gap-3 mb-4">
              <span className="font-medium text-slate-600">{config.currency === "NGN" ? "₦" : "$"}</span>
              <input
                type="number"
                placeholder={config.currency === "NGN" ? "21000" : "15"}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-slate-800 focus:outline-none focus:border-[#335E78]"
              />
            </div>
            
            <button
              onClick={handleOneTime}
              disabled={isInitializing}
              className="w-full bg-[#335E78] text-white font-medium py-3 rounded-lg hover:bg-[#2A5975] transition-colors disabled:opacity-50"
            >
              {isInitializing ? "Preparing..." : "Give Once"}
            </button>
          </div>

          {/* Monthly Support */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-2">Monthly Support</h3>
            <p className="text-sm text-slate-500 mb-4">Partner with us long-term.</p>
            
            <div className="space-y-3">
              {config.variants.filter((v: any) => v.donationType === "monthly").map((variant: any) => (
                <button
                  key={variant.tierKey}
                  onClick={() => handleMonthly(variant.storeId, variant.tierKey)}
                  disabled={isInitializing}
                  className="w-full flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:border-[#335E78] hover:bg-slate-50 transition-all disabled:opacity-50 text-left"
                >
                  <span className="font-medium text-slate-700">{variant.displayLabel}</span>
                  <span className="text-[#335E78] font-semibold text-sm">Select</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex justify-center">
            <button
              onClick={handleMaybeLater}
              className="text-slate-400 text-sm font-medium hover:text-slate-600 transition-colors"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
