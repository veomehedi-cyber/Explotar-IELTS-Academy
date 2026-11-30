"use client";

import { MessageCircle, Loader2 } from "lucide-react";
import { submitContactLead } from "@/app/actions/leads";
import { Honeypot } from "@/components/forms/honeypot";
import { useLeadForm } from "@/components/forms/use-lead-form";
import { Toast } from "@/components/ui/toast";
import { site } from "@/lib/site";
import { contactInterests } from "@/lib/validation/lead";

const input =
  "min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition aria-[invalid=true]:border-rose-500 focus:border-primary focus:ring-2 focus:ring-rose-100 disabled:opacity-60";

export function ContactForm() {
  const { pending, errors, toast, closeToast, onSubmit } = useLeadForm(
    "contact",
    submitContactLead,
    "Thank you! Your message has been sent. Our team will contact you soon."
  );

  return (
    <>
      <form
        onSubmit={onSubmit}
        noValidate
        aria-busy={pending}
        className="relative space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8"
      >
        <Honeypot />
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">
              Full name
            </label>
            <input id="name" name="name" autoComplete="name" autoCapitalize="words" enterKeyHint="next" disabled={pending} className={input} aria-invalid={!!errors.name} />
            {errors.name && <p className="mt-1.5 text-sm font-medium text-rose-700">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
              Phone / WhatsApp
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="01XXXXXXXXX"
              disabled={pending}
              className={input}
              aria-invalid={!!errors.phone}
            />
            {errors.phone && <p className="mt-1.5 text-sm font-medium text-rose-700">{errors.phone}</p>}
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">
              Email <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" enterKeyHint="next" disabled={pending} className={input} aria-invalid={!!errors.email} />
            {errors.email && <p className="mt-1.5 text-sm font-medium text-rose-700">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="interest" className="mb-2 block text-sm font-semibold">
              I am interested in
            </label>
            <select id="interest" name="interest" disabled={pending} className={input} defaultValue={contactInterests[0]}>
              {contactInterests.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            {errors.interest && <p className="mt-1.5 text-sm font-medium text-rose-700">{errors.interest}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="message" className="mb-2 block text-sm font-semibold">
            Message
          </label>
          <textarea id="message" name="message" rows={5} disabled={pending} className={input} aria-invalid={!!errors.message} />
          {errors.message && <p className="mt-1.5 text-sm font-medium text-rose-700">{errors.message}</p>}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {pending && <Loader2 className="animate-spin" size={18} aria-hidden />}
          {pending ? "Sending..." : "Send message"}
        </button>
        <p className="text-sm text-slate-500">
          Prefer to chat?{" "}
          <a
            className="inline-flex min-h-tap items-center gap-1 font-semibold text-primary"
            href={`https://wa.me/${site.whatsapp}`}
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={14} aria-hidden /> WhatsApp us
          </a>{" "}
          or email{" "}
          <a className="font-semibold text-primary" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </p>
      </form>
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
