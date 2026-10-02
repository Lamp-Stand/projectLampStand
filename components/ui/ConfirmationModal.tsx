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
      <div className="relative mx-auto w-[85%] max-w-sm rounded-lg bg-surface p-6 shadow-xl">
        {/* Close button */}
        <button
          id={`${idPrefix}-close`}
          onClick={onCancel}
          className="absolute top-4 right-4 text-text-modal-close transition-colors hover:text-slate-600"
        >
          <X className="w-8 h-8" />
        </button>

        {/* Message */}
        <p className="mt-10 mb-8 px-2 text-center text-compact text-text-body">
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            id={`${idPrefix}-yes`}
            onClick={onConfirm}
            className="flex-1 rounded-md bg-primary-deep py-4 text-md font-medium text-white transition-all hover:bg-primary-deep-hover active:scale-95"
          >
            Yes
          </button>
          <button
            id={`${idPrefix}-no`}
            onClick={onCancel}
            className="flex-1 rounded-md border border-primary py-4 text-md font-medium text-slate-700 transition-all hover:bg-slate-50 active:scale-95"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
