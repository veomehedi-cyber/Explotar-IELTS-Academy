"use client";

import { useEffect } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";

export type ToastState = { id: number; type: "success" | "error"; message: string };

/** A small self-dismissing notification. Render it once per form; it is announced to screen readers. */
export function Toast({ toast, onClose }: { toast: ToastState | null; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 6500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const ok = toast.type === "success";
  return (
    <div
      role={ok ? "status" : "alert"}
      aria-live={ok ? "polite" : "assertive"}
      className={`fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[60] flex items-start gap-3 rounded-2xl border p-4 shadow-xl sm:inset-x-auto sm:right-6 sm:w-96 lg:bottom-6 ${
        ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-rose-200 bg-rose-50 text-rose-900"
      }`}
    >
      {ok ? <CheckCircle2 className="mt-0.5 shrink-0" size={20} /> : <XCircle className="mt-0.5 shrink-0" size={20} />}
      <p className="flex-1 text-sm font-medium leading-6">{toast.message}</p>
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="-m-2 inline-flex h-11 w-11 shrink-0 items-center justify-center opacity-70 hover:opacity-100">
        <X size={18} />
      </button>
    </div>
  );
}
