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
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-5" role="dialog" aria-modal="true" aria-label={message}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onCancel}
      />

      {/* Modal card */}
      <div className="relative h-[206px] w-[300px] max-w-full bg-surface px-[23px] pt-12 shadow-xl">
        {/* Close button */}
        <button
          id={`${idPrefix}-close`}
          onClick={onCancel}
          className="absolute right-2.5 top-2.5 text-text-modal-close transition-colors hover:text-slate-600"
        >
          <X className="size-4" strokeWidth={1.5} />
        </button>

        {/* Message */}
        <p className="mx-auto min-h-10 max-w-[230px] text-center text-[14px] leading-5 text-text-body">
          {message}
        </p>

        {/* Actions */}
        <div className="mt-[26px] flex gap-2">
          <button
            id={`${idPrefix}-yes`}
            onClick={onConfirm}
            className="h-[42px] flex-1 rounded-lg bg-primary py-2.5 text-[14px] font-medium text-white transition-all hover:bg-primary-hover active:scale-95"
          >
            Yes
          </button>
          <button
            id={`${idPrefix}-no`}
            onClick={onCancel}
            className="h-[42px] flex-1 rounded-lg border border-primary py-2.5 text-[14px] font-medium text-primary transition-all hover:bg-primary-pale active:scale-95"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
