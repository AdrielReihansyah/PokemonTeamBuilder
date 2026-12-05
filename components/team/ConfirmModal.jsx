"use client";

import { createPortal } from "react-dom";
import { LoaderCircle, X } from "lucide-react";
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/lib/buttonStyles";

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel,
  tone = "primary",
  isBusy = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen || typeof document === "undefined") return null;

  const confirmClass =
    tone === "danger"
      ? "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 font-medium text-white transition-[background-color,transform] duration-150 hover:bg-red-700 active:scale-[0.98] disabled:opacity-60"
      : PRIMARY_BUTTON;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="glass-panel w-full max-w-md animate-rise-in bg-white/95 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="confirm-modal-title" className="text-lg font-semibold text-stone-900">
            {title}
          </h2>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            aria-label="Tutup pop-up"
            className="rounded-lg p-1.5 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50"
          >
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-stone-600">{description}</p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" disabled={isBusy} onClick={onCancel} className={SECONDARY_BUTTON}>
            Batal
          </button>
          <button type="button" disabled={isBusy} onClick={onConfirm} className={confirmClass}>
            {isBusy && <LoaderCircle className="size-4 animate-spin" strokeWidth={2} />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
