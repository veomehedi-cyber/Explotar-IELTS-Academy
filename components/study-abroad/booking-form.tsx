"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import { bookCounselling, type BookingResult } from "@/app/actions/study-abroad";
import { Honeypot } from "@/components/forms/honeypot";

const field =
  "mt-1.5 min-h-12 w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-base text-white placeholder:text-white/40 outline-none backdrop-blur focus:border-rose-300 focus:ring-2 focus:ring-rose-400/30 [&>option]:text-slate-900";

const COUNTRIES = ["United Kingdom", "Canada", "Australia", "USA", "Europe", "Malaysia", "Japan", "Not sure yet"];

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white shadow-lg shadow-rose-900/40 hover:bg-rose-600 disabled:opacity-60 sm:col-span-2">
      {pending && <Loader2 size={18} className="animate-spin" aria-hidden />} {pending ? "Sending…" : "Book my session"}
    </button>
  );
}

export function BookingForm() {
  const [state, action] = useFormState<BookingResult, FormData>(bookCounselling, {});
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);
  const err = (k: string) => state.fieldErrors?.[k];

  if (state.ok) {
    return (
      <div role="status" className="rounded-3xl border border-emerald-300/30 bg-emerald-400/10 p-8 text-center">
        <CheckCircle2 size={44} className="mx-auto text-emerald-300" aria-hidden />
        <p className="mt-4 text-xl font-bold">Your request is booked!</p>
        <p className="mt-2 font-bangla text-white/80">ধন্যবাদ! আমাদের কাউন্সেলর শীঘ্রই আপনাকে কল করে সময় নিশ্চিত করবেন।</p>
      </div>
    );
  }
  return (
    <form action={action} noValidate className="relative grid gap-4 sm:grid-cols-2">
      <Honeypot />
      <input type="hidden" name="startedAt" value={startedAt} />
      <label className="text-sm font-semibold">Full name *
        <input name="name" autoComplete="name" className={field} placeholder="আপনার নাম" aria-invalid={!!err("name")} />
        {err("name") && <span className="mt-1 block text-rose-300">{err("name")}</span>}
      </label>
      <label className="text-sm font-semibold">Mobile number *
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} placeholder="01XXXXXXXXX" aria-invalid={!!err("phone")} />
        {err("phone") && <span className="mt-1 block text-rose-300">{err("phone")}</span>}
      </label>
      <label className="text-sm font-semibold">Email
        <input name="email" type="email" inputMode="email" autoComplete="email" className={field} placeholder="you@example.com" aria-invalid={!!err("email")} />
        {err("email") && <span className="mt-1 block text-rose-300">{err("email")}</span>}
      </label>
      <label className="text-sm font-semibold">Preferred country
        <select name="country" defaultValue="" className={field}>
          <option value="">Choose a country</option>
          {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Study level
        <select name="level" defaultValue="" className={field}>
          <option value="">Choose a level</option>
          {["Diploma", "Bachelor's", "Master's", "PhD", "Foundation / Pathway"].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Planned intake
        <input name="intake" className={field} placeholder="e.g. September 2027" />
      </label>
      <label className="text-sm font-semibold">Preferred session date
        <input name="date" type="date" className={field} aria-invalid={!!err("date")} />
      </label>
      <label className="text-sm font-semibold">Session type
        <select name="mode" defaultValue="At the campus" className={field}>
          <option>At the campus</option>
          <option>Online (video call)</option>
          <option>Phone call</option>
        </select>
      </label>
      <label className="text-sm font-semibold sm:col-span-2">Anything we should know?
        <textarea name="notes" rows={3} className={field} placeholder="Your subject, IELTS score, budget…" />
      </label>
      {state.error && <p role="alert" className="rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-100 sm:col-span-2">{state.error}</p>}
      <Submit />
    </form>
  );
}
