"use server";

import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";

export type BookingResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const clean = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

/** "Book a counselling session" on /study-abroad. Saved as a lead (source: study_abroad). */
export async function bookCounselling(_: BookingResult, f: FormData): Promise<BookingResult> {
  if (clean(f, "website", 200)) return { ok: true }; // honeypot
  const started = Number(f.get("startedAt"));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 2500) return { ok: true };

  const name = clean(f, "name", 100);
  const phone = clean(f, "phone", 20);
  const email = clean(f, "email", 254);
  const country = clean(f, "country", 80);
  const level = clean(f, "level", 60);
  const intake = clean(f, "intake", 60);
  const date = clean(f, "date", 10);
  const mode = clean(f, "mode", 30);
  const notes = clean(f, "notes", 1200);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your name.";
  if (!/^\+?[0-9\s-]{8,16}$/.test(phone)) fieldErrors.phone = "Enter a valid phone number.";
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fieldErrors.email = "Enter a valid email address.";
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) fieldErrors.date = "Pick a valid date.";
  if (Object.keys(fieldErrors).length) return { error: "Please check the highlighted fields.", fieldErrors };
  if (!hasSupabaseEnv()) return { error: "We could not send your request right now. Please call or WhatsApp us." };

  const message = [
    "Study abroad counselling request",
    level && `Study level: ${level}`,
    intake && `Planned intake: ${intake}`,
    date && `Preferred date: ${date}`,
    mode && `Session: ${mode}`,
    notes && `Notes: ${notes}`,
  ].filter(Boolean).join("\n");

  const { error } = await createPublicClient().from("leads").insert({
    source: "study_abroad",
    full_name: name,
    phone,
    email: email || null,
    interested_in: country ? `Study abroad: ${country}`.slice(0, 120) : "Study abroad",
    message: message.slice(0, 2000),
  });
  if (error) {
    console.error("[study-abroad] booking failed:", error.message);
    return { error: "Something went wrong. Please try again or WhatsApp us." };
  }
  return { ok: true };
}
