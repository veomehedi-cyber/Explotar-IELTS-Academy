"use client";

import { Loader2 } from "lucide-react";
import { submitCounselingLead } from "@/app/actions/leads";
import { Honeypot } from "@/components/forms/honeypot";
import { useLeadForm } from "@/components/forms/use-lead-form";
import { Toast } from "@/components/ui/toast";
import { counselingInterests } from "@/lib/validation/lead";

const field =
  "mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-base font-normal outline-none focus:border-primary focus:ring-2 focus:ring-rose-100 disabled:opacity-60 aria-[invalid=true]:border-rose-500";

/** The "Free counseling" form on the home page. Saves into the leads table (source = counseling). */
export function CounselingForm() {
  const { pending, errors, toast, closeToast, onSubmit } = useLeadForm(
    "counseling",
    submitCounselingLead,
    "Thank you! Your request is received. Our team will contact you soon."
  );

  return (
    <>
      <form onSubmit={onSubmit} noValidate aria-busy={pending} className="relative mt-7 grid gap-4 sm:grid-cols-2">
        <Honeypot />
        <label className="text-sm font-medium" htmlFor="c-name">
          Full name
          <input id="c-name" name="name" autoComplete="name" autoCapitalize="words" enterKeyHint="next" placeholder="আপনার নাম" disabled={pending} aria-invalid={!!errors.name} className={field} />
          {errors.name && <span className="mt-1 block text-sm font-medium text-rose-700">{errors.name}</span>}
        </label>
        <label className="text-sm font-medium" htmlFor="c-phone">
          Mobile number
          <input id="c-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="01XXXXXXXXX" disabled={pending} aria-invalid={!!errors.phone} className={field} />
          {errors.phone && <span className="mt-1 block text-sm font-medium text-rose-700">{errors.phone}</span>}
        </label>
        <label className="text-sm font-medium sm:col-span-2" htmlFor="c-email">
          Email (optional)
          <input id="c-email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" enterKeyHint="next" placeholder="you@example.com" disabled={pending} aria-invalid={!!errors.email} className={field} />
          {errors.email && <span className="mt-1 block text-sm font-medium text-rose-700">{errors.email}</span>}
        </label>
        <label className="text-sm font-medium sm:col-span-2" htmlFor="c-interest">
          Interested in
          <select id="c-interest" name="interest" defaultValue="" disabled={pending} aria-invalid={!!errors.interest} className={field}>
            <option value="" disabled>
              Select your interest
            </option>
            {counselingInterests.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          {errors.interest && <span className="mt-1 block text-sm font-medium text-rose-700">{errors.interest}</span>}
        </label>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
        >
          {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
          {pending ? "Sending..." : "Request free counseling"}
        </button>
      </form>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
