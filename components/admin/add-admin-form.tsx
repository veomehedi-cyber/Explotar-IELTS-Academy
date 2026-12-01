"use client";

import { useRef, useEffect } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { addAdmin, type AdminFormState } from "@/app/admin/admin-accounts";
import { btn, field, Notice } from "./ui";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${btn} w-full`}>
      {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Add admin
    </button>
  );
}

export function AddAdminForm() {
  const [state, action] = useFormState<AdminFormState, FormData>(addAdmin, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);

  return (
    <form ref={ref} action={action} className="mt-5 space-y-4">
      <label className="block text-sm font-semibold">Name<input name="full_name" className={`${field} mt-1.5`} placeholder="Staff name" /></label>
      <label className="block text-sm font-semibold">Email<input name="email" type="email" required className={`${field} mt-1.5`} placeholder="name@gmail.com" /></label>
      <label className="block text-sm font-semibold">Password<input name="password" type="password" minLength={8} autoComplete="new-password" className={`${field} mt-1.5`} placeholder="At least 8 characters" /></label>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && <Notice>{state.ok}</Notice>}
      <Submit />
    </form>
  );
}
