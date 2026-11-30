"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastState } from "@/components/ui/toast";
import { readFields, validateLead, type FieldErrors, type LeadResult, type LeadSource } from "@/lib/validation/lead";

/**
 * Shared behaviour of the lead forms: validate with zod in the browser, call the Server Action,
 * show a loading state, a toast, and per-field errors from the server when it disagrees.
 */
/** After a failed submit, move to the first wrong field (on phones it may be off-screen). */
function focusFirstError(form: HTMLFormElement) {
  window.setTimeout(() => {
    const el = form.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 50);
}

export function useLeadForm(source: LeadSource, action: (formData: FormData) => Promise<LeadResult>, successMessage: string) {
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [toast, setToast] = useState<ToastState | null>(null);
  const shownAt = useRef(0);

  // Time the form was shown; the server rejects submissions that arrive impossibly fast.
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const closeToast = useCallback(() => setToast(null), []);
  const notify = (type: ToastState["type"], message: string) => setToast({ id: Date.now(), type, message });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    const form = e.currentTarget;
    const data = new FormData(form);

    const checked = validateLead(source, readFields(data));
    if (!checked.ok) {
      setErrors(checked.fieldErrors);
      notify("error", "Please check the highlighted fields.");
      focusFirstError(form);
      return;
    }

    setErrors({});
    setPending(true);
    data.set("startedAt", String(shownAt.current));
    try {
      const result = await action(data);
      if (result.ok) {
        form.reset();
        shownAt.current = Date.now();
        notify("success", successMessage);
      } else {
        setErrors(result.fieldErrors ?? {});
        notify("error", result.error);
        focusFirstError(form);
      }
    } catch {
      notify("error", "Could not reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return { pending, errors, toast, closeToast, onSubmit };
}
