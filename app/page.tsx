"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Loader from "@/components/ui/loader";

const Page = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [code, setCode] = useState(["", "", "", ""]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [country, setCountry] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const isLoading = false;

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

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  const handleSubmit = () => {
    router.push("/dashboard");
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
                  label="Enter Address "
                  placeholder="Enter Address "
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Create Password"
                  placeholder="At least 8 characters"
                  value={password}
                  type="password"
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Input
                  label="Confirm Password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  type="password"
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              <div className="mt-20">
                <Button
                  text="Continue"
                  isDisabled={!email}
                  onClick={handleNext}
                  className="w-full"
                />
              </div>

              <div className="text-[#535353] text-lg mt-auto pt-10 mb-8 text-center">
                By clicking ‘continue’, you agree to our{" "}
                <span className="underline text-[#464646]">
                  terms and conditions
                </span>{" "}
                and{" "}
                <span className="underline text-[#464646]">privacy policy</span>
              </div>
            </>
          )}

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

              <div className="gap-2 text-center mt-20">
                <p>Didn&apos;t receive a code? </p>
                <button className="text-[#335E78] cursor-pointer font-bold">
                  Resend code
                </button>
              </div>

              <div className="mt-auto pt-10 mb-8">
                <Button
                  text="Continue"
                  isDisabled={code.some((digit) => !digit)}
                  onClick={handleNext}
                  className="w-full"
                />
              </div>
            </>
          )}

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
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-[#535353] font-semibold mb-1.5">
                    Phone Number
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
                <div>
                  <label className="block text-[#535353] font-semibold mb-1.5">
                    Country
                  </label>
                  <input
                    className="w-full h-13 pl-4 pr-4 border border-[#e5e7eb] rounded-lg outline-none focus:border-[#335E78] transition-colors"
                    placeholder="Nigeria"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
                <div className="pt-6">
                  <Button
                    text="Continue"
                    isDisabled={!firstName || !lastName || !password}
                    onClick={handleSubmit}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default Page;
