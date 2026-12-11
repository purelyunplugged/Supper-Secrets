import React from 'react';
import { ShieldAlert, X } from 'lucide-react';

interface ConfirmActionModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmActionModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  isDanger = false,
  onConfirm,
  onCancel,
}: ConfirmActionModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="archival-folio w-full max-w-md p-5 sm:p-8 relative max-h-[92dvh] overflow-y-auto">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3.5 right-3.5 p-2 text-[#BFB49C] hover:text-[#DFCA9B] transition-colors focus-visible:outline-2 focus-visible:outline-[#C9A86A]"
          aria-label="Close confirmation dialog"
        >
          <X className="w-4 h-4" strokeWidth={1.2} />
        </button>

        <div className="flex items-start gap-3 mb-4 pr-6">
          <ShieldAlert
            strokeWidth={1.2}
            className={`w-5 h-5 mt-1 shrink-0 ${
              isDanger ? 'text-red-400' : 'text-[#C9A86A]'
            }`}
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A86A]/80 mb-1">
              Archivist Verification
            </p>
            <h3 id="confirm-modal-title" className="text-xl sm:text-2xl font-display font-semibold text-[#F2E4C4]">
              {title}
            </h3>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#EDE3CE]/85 mb-6">{description}</p>

        <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-[#C9A86A]/20">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] px-4 py-2 text-xs uppercase tracking-[0.16em] text-[#BFB49C] border border-[#C9A86A]/25 hover:border-[#C9A86A]/60 hover:text-[#F2E4C4] transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[42px] px-5 py-2 text-xs uppercase tracking-[0.16em] font-medium transition-colors ${
              isDanger
                ? 'bg-[#7A2323] text-[#F5ECD7] border border-red-400/40 hover:bg-[#932B2B]'
                : 'bg-[#C9A86A] text-[#091711] hover:bg-[#DFCA9B]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
