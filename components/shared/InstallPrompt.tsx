"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Share, PlusSquare, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandaloneMode) {
      return;
    }

    // Check if dismissed previously
    const isDismissed = localStorage.getItem("lampstand_pwa_dismissed") === "true";
    if (isDismissed) {
      return;
    }

    // Check if device is iOS Safari
    const ua = window.navigator.userAgent;
    const isIosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;

    if (isIosDevice) {
      // Defer state update to next macrotask to avoid synchronous render cascade
      const timer = setTimeout(() => {
        setIsIOS(true);
        setIsVisible(true);
      }, 0);
      return () => clearTimeout(timer);
    }

    // On Android / Chromium browsers, catch beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem("lampstand_pwa_dismissed", "true");
  };

  // Do not show if already installed, dismissed, or neither iOS nor prompt ready
  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed bottom-5 left-4 right-4 z-50 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-md transition-all sm:left-auto sm:right-6">
      <div className="flex items-start gap-3">
        {/* App Logo */}
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50 shadow-sm">
          <Image
            src="/icons/icon-192x192.png"
            alt="Lampstand logo"
            width={48}
            height={48}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Install Lampstand</h4>
            <button
              onClick={handleDismiss}
              aria-label="Close install prompt"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-0.5 text-xs text-slate-600">
            {isIOS
              ? "Install on your iPhone or iPad for quick access and full-screen worship experience."
              : "Install the app for faster loading and a full-screen experience."}
          </p>

          {/* iOS Safari Instructions */}
          {isIOS ? (
            <div className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700 border border-slate-100">
              <div className="flex items-center gap-1.5 font-medium">
                <span>1. Tap the Share button</span>
                <Share className="h-3.5 w-3.5 text-sky-600 inline" />
                <span>in Safari</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 font-medium">
                <span>2. Select</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1">
                  Add to Home Screen
                  <PlusSquare className="h-3.5 w-3.5 text-slate-700 inline" />
                </span>
              </div>
            </div>
          ) : (
            /* Android / Desktop install button */
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={handleInstallClick}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-primary-active px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-95 active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                Install App
              </button>
              <button
                onClick={handleDismiss}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 transition-colors"
              >
                Not now
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
