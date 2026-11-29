"use client";

import { useState } from "react";
import { site } from "@/lib/site";

const interests = [
  "IELTS Offline Batch",
  "Online Private Batch",
  "Online PTE",
  "Online Spoken English",
  "Online Grammar",
  "Mock Test",
  "Something else",
];

type Errors = Partial<Record<"name" | "phone" | "email" | "message", string>>;

const input =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100";

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const interest = String(data.get("interest") || "");
    const message = String(data.get("message") || "").trim();

    const next: Errors = {};
    if (name.length < 2) next.name = "Please enter your name.";
    if (!/^\+?[0-9\s-]{8,16}$/.test(phone)) next.phone = "Enter a valid phone number.";
    if (email && !/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid email address.";
    if (message.length < 5) next.message = "Please write a short message.";
    setErrors(next);
    if (Object.keys(next).length) return;

    // No backend yet: the message is sent through WhatsApp so the team receives it instantly.
    const text = [
      `Hello ${site.name},`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      email ? `Email: ${email}` : "",
      `Interested in: ${interest}`,
      `Message: ${message}`,
    ]
      .filter(Boolean)
      .join("\n");
    window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    setSent(true);
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-semibold">
            Full name
          </label>
          <input id="name" name="name" autoComplete="name" className={input} aria-invalid={!!errors.name} />
          {errors.name && <p className="mt-1.5 text-sm text-primary">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
            Phone / WhatsApp
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={input} aria-invalid={!!errors.phone} />
          {errors.phone && <p className="mt-1.5 text-sm text-primary">{errors.phone}</p>}
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold">
            Email <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <input id="email" name="email" type="email" autoComplete="email" className={input} aria-invalid={!!errors.email} />
          {errors.email && <p className="mt-1.5 text-sm text-primary">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="interest" className="mb-2 block text-sm font-semibold">
            I am interested in
          </label>
          <select id="interest" name="interest" className={input} defaultValue={interests[0]}>
            {interests.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-semibold">
          Message
        </label>
        <textarea id="message" name="message" rows={5} className={input} aria-invalid={!!errors.message} />
        {errors.message && <p className="mt-1.5 text-sm text-primary">{errors.message}</p>}
      </div>
      <button
        type="submit"
        className="w-full rounded-full bg-primary px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-rose-700 sm:w-auto"
      >
        Send via WhatsApp
      </button>
      <p className="text-sm text-slate-500">
        Your message opens in WhatsApp so our team can reply quickly. Prefer email?{" "}
        <a className="font-semibold text-primary" href={`mailto:${site.email}`}>
          {site.email}
        </a>
      </p>
      {sent && (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          Thanks! WhatsApp should have opened with your message. If it did not, please call {site.phone}.
        </p>
      )}
    </form>
  );
}
