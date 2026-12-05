"use client";

import { useEffect } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

const TOAST_DURATION_MS = 4000;

const TONES = {
  error: { Icon: CircleAlert, className: "border-red-200 bg-red-50 text-red-800" },
  success: { Icon: CircleCheck, className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const { Icon, className } = TONES[toast.tone];

  return (
    <div
      key={toast.id}
      role={toast.tone === "error" ? "alert" : "status"}
      className={`fixed right-4 bottom-4 z-40 flex max-w-sm animate-rise-in items-start gap-3 rounded-xl border p-4 text-sm shadow-lg ${className}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
      <p className="flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="rounded-md opacity-70 transition-opacity hover:opacity-100"
      >
        <X className="size-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
