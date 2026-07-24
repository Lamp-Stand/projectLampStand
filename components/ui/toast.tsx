"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  visible: boolean;
  onDismiss: () => void;
  durationMs?: number;
};

/**
 * Reusable top-center toast notification.
 *
 * Usage:
 *   const [toast, setToast] = useState<{ message: string } | null>(null);
 *   <Toast message={toast?.message ?? ""} visible={!!toast} onDismiss={() => setToast(null)} />
 */
export function Toast({
  message,
  visible,
  onDismiss,
  durationMs = 2000,
}: ToastProps) {
  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [visible, onDismiss, durationMs]);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-[60px] pointer-events-none">
      <div
        className="rounded-[4px] px-[16px] py-[8px] animate-toast-slide"
        style={{ backgroundColor: "#E8ECEF" }}
      >
        <span
          className="font-sans text-[12px] font-normal leading-[16px] whitespace-nowrap"
          style={{ color: "#184159" }}
        >
          {message}
        </span>
      </div>

      <style jsx>{`
        @keyframes toastSlideDown {
          0% {
            opacity: 0;
            transform: translateY(-12px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-toast-slide {
          animation: toastSlideDown 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
