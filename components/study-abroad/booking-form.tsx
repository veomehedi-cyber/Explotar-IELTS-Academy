"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, ChevronDown, Loader2, Send } from "lucide-react";
import { bookCounselling, type BookingResult } from "@/app/actions/study-abroad";
import { Honeypot } from "@/components/forms/honeypot";
import type { ProfileField, ProfileGroup } from "@/lib/validation/study-abroad";

const field =
  "mt-1.5 min-h-12 w-full rounded-xl border border-white/15 bg-white/[.07] px-4 py-3 text-base font-normal text-white placeholder:text-white/35 outline-none transition focus:border-rose-300 focus:bg-white/10 focus:ring-2 focus:ring-rose-400/30 aria-[invalid=true]:border-rose-400";
// Dropdown lists use the light system style with explicit dark text, so options are always readable.
const selectCls = `${field} cursor-pointer appearance-none pr-11 [color-scheme:light] [&>option]:bg-white [&>option]:text-slate-900`;
const dateCls = `${field} [color-scheme:dark]`;

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-orange-500 px-8 text-lg font-semibold text-white shadow-xl shadow-rose-900/40 transition hover:brightness-110 disabled:opacity-60">
      {pending ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Send size={20} aria-hidden />}
      {pending ? "Sending…" : "Submit my profile"}
    </button>
  );
}

function Input({ f, error }: { f: ProfileField; error?: string }) {
  const common = { id: `sa-${f.name}`, name: f.name, "aria-invalid": !!error || undefined, className: field };
  return (
    <label htmlFor={`sa-${f.name}`} className={`block text-sm font-semibold text-white/90 ${f.wide ? "sm:col-span-2" : ""}`}>
      {f.label} {f.required && <span className="text-rose-300">*</span>}
      {f.type === "select" ? (
        <span className="relative block">
          <select {...common} className={selectCls} defaultValue="">
            <option value="">Select…</option>
            {f.options!.map((o) => <option key={o}>{o}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden className="pointer-events-none absolute right-4 top-1/2 mt-[3px] -translate-y-1/2 text-white/70" />
        </span>
      ) : f.type === "textarea" ? (
        <textarea {...common} rows={3} maxLength={f.max} placeholder={f.placeholder} />
      ) : (
        <input {...common} className={f.type === "date" ? dateCls : field} type={f.type === "number" ? "text" : f.type ?? "text"} maxLength={f.max} placeholder={f.placeholder}
          inputMode={f.type === "tel" ? "tel" : f.type === "email" ? "email" : f.type === "number" ? "decimal" : undefined}
          autoComplete={f.name === "name" ? "name" : f.name === "phone" ? "tel" : f.name === "email" ? "email" : "off"} />
      )}
      {error && <span className="mt-1 block font-normal text-rose-300">{error}</span>}
    </label>
  );
}

/** Full student profile for study abroad counselling. */
export function BookingForm({ groups }: { groups: ProfileGroup[] }) {
  const [state, action] = useActionState<BookingResult, FormData>(bookCounselling, {});
  const [startedAt, setStartedAt] = useState(0);
  useEffect(() => setStartedAt(Date.now()), []);
  useEffect(() => {
    if (state.fieldErrors) document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div role="status" className="rounded-3xl border border-emerald-300/30 bg-emerald-400/10 p-10 text-center">
        <CheckCircle2 size={52} className="mx-auto text-emerald-300" aria-hidden />
        <p className="mt-4 text-2xl font-bold">Your profile has been submitted!</p>
        <p className="mt-3 font-bangla text-lg text-white/80">ধন্যবাদ! আমাদের কাউন্সেলর আপনার প্রোফাইল দেখে শীঘ্রই যোগাযোগ করবেন।</p>
      </div>
    );
  }

  return (
    <KeepForm action={action} noValidate className="relative space-y-5">
      <Honeypot />
      <input type="hidden" name="startedAt" value={startedAt} />
      {groups.map((g, i) => {
        const hasError = g.fields.some((f) => state.fieldErrors?.[f.name]);
        const body = (
          <div className="grid gap-4 p-5 pt-1 sm:grid-cols-2 sm:p-6 sm:pt-1">
            {g.fields.map((f) => <Input key={f.name} f={f} error={state.fieldErrors?.[f.name]} />)}
          </div>
        );
        const head = (
          <>
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-sm font-bold">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{g.title}{g.optional && <span className="ml-2 text-xs font-medium text-white/50">(if applicable)</span>}</span>
              <span className="block font-bangla text-sm text-white/50">{g.bn}</span>
            </span>
          </>
        );
        return g.optional ? (
          <details key={g.title} open={hasError} className="group rounded-2xl border border-white/10 bg-white/[.03]">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 px-5 py-3 sm:px-6 [&::-webkit-details-marker]:hidden">
              {head}
              <ChevronDown size={20} className="shrink-0 text-white/60 transition group-open:rotate-180" aria-hidden />
            </summary>
            {body}
          </details>
        ) : (
          <fieldset key={g.title} className="rounded-2xl border border-white/10 bg-white/[.03]">
            <legend className="sr-only">{g.title}</legend>
            <div className="flex items-center gap-3 px-5 py-4 sm:px-6">{head}</div>
            {body}
          </fieldset>
        );
      })}
      {state.error && <p role="alert" className="rounded-xl bg-rose-500/15 px-4 py-3 text-sm text-rose-100">{state.error}</p>}
      <Submit />
      <p className="text-center text-xs text-white/45">Your information is only used by Explotar IELTS Academy to counsel you.</p>
    </KeepForm>
  );
}
