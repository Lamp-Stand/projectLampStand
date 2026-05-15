"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter, useParams } from "next/navigation";

export default function SupportPage() {
  const router = useRouter();
  const params = useParams();

  const [oneTimeAmount, setOneTimeAmount] = useState<string>("");
  const [monthlyAmount, setMonthlyAmount] = useState<string>("");

  const handleOneTimeSelect = (amount: string) => {
    setOneTimeAmount(amount);
    // clear the other type when interacting
    setMonthlyAmount("");
  };

  const handleMonthlySelect = (amount: string) => {
    setMonthlyAmount(amount);
    // clear the other type when interacting
    setOneTimeAmount("");
  };

  return (
    <div className="flex flex-col min-h-screen bg-background pb-[100px]">
      <div className="px-[21px] pt-[24px]">
        {/* Back Button */}
        <button onClick={() => router.back()} className="mb-[24px]">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20 12H4M4 12L10 6M4 12L10 18"
              stroke="#335E78"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Header Tags */}
        <div className="flex items-center gap-[4px] mb-[5px]">
          <Image
            src="/icons/ph_read-cv-logo-bold.svg"
            alt=""
            width={12}
            height={12}
            priority
          />
          <span
            className="font-sans text-[11px] font-semibold leading-[14px] tracking-[0.5px] uppercase"
            style={{ color: "#92ADBE" }}
          >
            SUPPORT
          </span>
        </div>

        {/* Title */}
        <h1 className="font-sans text-[24px] font-semibold text-[#184159] leading-[32px] mb-[12px]">
          Support the Mission
        </h1>

        <p className="font-sans text-[12px] font-normal text-[#184159] leading-[18px] mb-[32px]">
          Lampstand is free right now because we believe formation should be accessible to every believer. We&apos;re a small team building something we believe matters deeply. If this journey has been meaningful to you, consider supporting what we&apos;re building.
        </p>

        {/* Section 1: One-Time Gift */}
        <div className="mb-[40px]">
          <h2 className="font-sans text-[15px] font-bold text-[#184159] leading-[20px] mb-[4px]">
            1.) One-Time Gift
          </h2>
          <p className="font-sans text-[12px] font-normal text-[#184159] leading-[18px] mb-[16px]">
            A simple way to support the mission
          </p>

          <div className="flex gap-[8px] mb-[20px]">
            {["5", "15", "30"].map((amt) => (
              <button
                key={amt}
                onClick={() => handleOneTimeSelect(amt)}
                className={`flex-1 h-[48px] rounded-[4px] border flex items-center justify-center transition-colors ${
                  oneTimeAmount === amt
                    ? "border-[#335E78] bg-[#F3F7FA]"
                    : "border-[#E5E7EB] bg-white"
                }`}
              >
                <span className={`font-sans text-[14px] font-semibold ${oneTimeAmount === amt ? "text-[#335E78]" : "text-[#535353]"}`}>
                  ${amt}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-[20px]">
            <label className="block font-sans text-[12px] font-bold text-[#535353] mb-[8px]">
              Give Another Amount
            </label>
            <input
              type="text"
              value={oneTimeAmount}
              onChange={(e) => handleOneTimeSelect(e.target.value)}
              placeholder="Enter Amount"
              className="w-full h-[48px] rounded-[4px] border border-[#E5E7EB] bg-white px-[16px] font-sans text-[14px] text-[#184159] outline-none focus:border-[#335E78]"
            />
          </div>

          <button className="w-full h-[48px] rounded-[8px] bg-[#335E78] flex items-center justify-center gap-[8px]">
            <span className="font-sans text-[14px] font-medium text-white">
              Give with
            </span>
            <span className="font-sans text-[16px] font-bold text-white tracking-tight">stripe</span>
          </button>
        </div>

        {/* Section 2: Monthly Support */}
        <div className="mb-[40px]">
          <h2 className="font-sans text-[15px] font-bold text-[#184159] leading-[20px] mb-[4px]">
            2.) Monthly Support
          </h2>
          <p className="font-sans text-[12px] font-normal text-[#184159] leading-[18px] mb-[16px]">
            Help us build and maintain the vision.
          </p>

          <div className="flex gap-[8px] mb-[20px]">
            {[
              { amount: "3", label: "PER MONTH" },
              { amount: "7", label: "PER MONTH" },
              { amount: "15", label: "PER MONTH" },
            ].map((opt) => (
              <button
                key={opt.amount}
                onClick={() => handleMonthlySelect(opt.amount)}
                className={`flex-1 h-[60px] rounded-[4px] border flex flex-col items-center justify-center transition-colors ${
                  monthlyAmount === opt.amount
                    ? "border-[#335E78] bg-[#F3F7FA]"
                    : "border-[#E5E7EB] bg-white"
                }`}
              >
                <span className={`font-sans text-[14px] font-semibold ${monthlyAmount === opt.amount ? "text-[#335E78]" : "text-[#535353]"}`}>
                  ${opt.amount}
                </span>
                <span className="font-sans text-[8px] font-normal text-[#8A8A8A] uppercase tracking-[0.5px]">
                  {opt.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mb-[20px]">
            <label className="block font-sans text-[12px] font-bold text-[#535353] mb-[8px]">
              Give Another Amount
            </label>
            <input
              type="text"
              value={monthlyAmount}
              onChange={(e) => handleMonthlySelect(e.target.value)}
              placeholder="Enter Amount"
              className="w-full h-[48px] rounded-[4px] border border-[#E5E7EB] bg-white px-[16px] font-sans text-[14px] text-[#184159] outline-none focus:border-[#335E78]"
            />
          </div>

          <button className="w-full h-[48px] rounded-[8px] bg-[#335E78] flex items-center justify-center gap-[8px]">
            <span className="font-sans text-[14px] font-medium text-white">
              Give with
            </span>
            <span className="font-sans text-[16px] font-bold text-white tracking-tight">stripe</span>
          </button>
        </div>

        {/* Footer Note */}
        <p className="font-sans text-[12px] font-normal text-[#184159] leading-[18px] mb-[40px]">
          ** No pressure. Every amount helps. You can also skip and come back to this anytime.
        </p>

        {/* Maybe Later Button */}
        <button
          onClick={() => router.push("/my-journey")}
          className="w-full h-[48px] rounded-[8px] border border-[#184159] bg-transparent flex items-center justify-center mb-[20px]"
        >
          <span className="font-sans text-[14px] font-semibold text-[#184159]">
            Maybe Later
          </span>
        </button>
      </div>
    </div>
  );
}
