"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { updateProfile, type ProfileState } from "@/app/dashboard/profile/actions";
import { inputClass } from "@/components/auth/shared";
import type { Profile } from "@/lib/auth/session";

const BANDS = ["4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-white hover:bg-rose-700 disabled:opacity-70">
      {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
      Save changes
    </button>
  );
}

export function ProfileForm({ profile, email }: { profile: Profile | null; email: string }) {
  const [state, action] = useFormState<ProfileState, FormData>(updateProfile, {});
  const err = (k: string) => state.fieldErrors?.[k];

  const field = (id: string, label: string, input: React.ReactNode, hint?: string) => (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</label>
      {input}
      {err(id) ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-700">{err(id)}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
  const describedBy = (id: string) => (err(id) ? `${id}-error` : undefined);

  return (
    <form action={action} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("full_name", "Full name",
          <input id="full_name" name="full_name" defaultValue={profile?.full_name ?? ""} autoComplete="name" maxLength={100}
            aria-invalid={!!err("full_name")} aria-describedby={describedBy("full_name")} className={inputClass} />)}
        {field("email", "Email",
          <input id="email" value={email} readOnly disabled className={`${inputClass} bg-slate-50`} />,
          "Your sign-in email. Contact us to change it.")}
        {field("phone", "Phone",
          <input id="phone" name="phone" type="tel" defaultValue={profile?.phone ?? ""} autoComplete="tel" placeholder="01712-345678"
            aria-invalid={!!err("phone")} aria-describedby={describedBy("phone")} className={inputClass} />)}
        {field("target_band", "Target band",
          <select id="target_band" name="target_band" defaultValue={profile?.target_band != null ? Number(profile.target_band).toFixed(1) : ""}
            aria-invalid={!!err("target_band")} aria-describedby={describedBy("target_band")} className={inputClass}>
            <option value="">Not set</option>
            {BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>)}
        {field("exam_date", "IELTS exam date",
          <input id="exam_date" name="exam_date" type="date" defaultValue={profile?.exam_date ?? ""}
            aria-invalid={!!err("exam_date")} aria-describedby={describedBy("exam_date")} className={inputClass} />,
          "We use it for the countdown on your dashboard.")}
      </div>

      {state.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-800">{state.error}</p>}
      {state.ok && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">Profile saved.</p>}
      <Save />
    </form>
  );
}
