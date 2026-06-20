"use client";

import { X } from "lucide-react";

interface ConfirmationModalProps {
  /** Whether the modal is visible */
  isOpen: boolean;
  /** The question/message shown in the modal */
  message: string;
  /** Called when the user clicks Yes */
  onConfirm: () => void;
  /** Called when the user clicks No or X or the backdrop */
  onCancel: () => void;
  /** Optional id prefix for testing (defaults to "confirm-modal") */
  idPrefix?: string;
}

const ConfirmationModal = ({
  isOpen,
  message,
  onConfirm,
  onCancel,
  idPrefix = "confirm-modal",
}: ConfirmationModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onCancel}
      />

      {/* Modal card */}
      <div className="relative bg-white rounded-lg shadow-xl w-[85%] max-w-sm mx-auto p-6">
        {/* Close button */}
        <button
          id={`${idPrefix}-close`}
          onClick={onCancel}
          className="absolute top-4 right-4 text-[#26392D] hover:text-slate-600 transition-colors"
        >
          <X className="w-8 h-8" />
        </button>

        {/* Message */}
        <p className="text-center text-[15px] text-[#535353] mt-10 mb-8 px-2">
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            id={`${idPrefix}-yes`}
            onClick={onConfirm}
            className="flex-1 bg-[#2A5975] text-white rounded-md py-4 text-[16px] font-medium hover:bg-[#224a62] active:scale-95 transition-all"
          >
            Yes
          </button>
          <button
            id={`${idPrefix}-no`}
            onClick={onCancel}
            className="flex-1 border border-[#335E78] text-slate-700 rounded-md py-4 text-[16px] font-medium hover:bg-slate-50 active:scale-95 transition-all"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
