"use server";

import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";
import { PROFILE_GROUPS, PROFILE_FIELDS } from "@/lib/validation/study-abroad";

export type BookingResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

/** Study abroad profile + counselling request. Saved as a lead (source: study_abroad) with the full profile in the message. */
export async function bookCounselling(_: BookingResult, f: FormData): Promise<BookingResult> {
  if (String(f.get("website") ?? "").trim()) return { ok: true }; // honeypot
  const started = Number(f.get("startedAt"));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 4000) return { ok: true };

  const v: Record<string, string> = {};
  for (const field of PROFILE_FIELDS) {
    let x = String(f.get(field.name) ?? "").trim().replace(/\s+/g, field.type === "textarea" ? " " : " ").slice(0, field.max ?? 80);
    if (field.options && x && !field.options.includes(x)) x = "";
    v[field.name] = x;
  }

  const fieldErrors: Record<string, string> = {};
  for (const field of PROFILE_FIELDS) if (field.required && !v[field.name]) fieldErrors[field.name] = `Please fill in “${field.label}”.`;
  if (v.name && v.name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (v.phone && !/^\+?[0-9\s-]{8,16}$/.test(v.phone)) fieldErrors.phone = "Enter a valid phone number.";
  if (v.whatsapp && !/^\+?[0-9\s-]{8,16}$/.test(v.whatsapp)) fieldErrors.whatsapp = "Enter a valid number.";
  if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) fieldErrors.email = "Enter a valid email address.";
  if (v.dob && !/^\d{4}-\d{2}-\d{2}$/.test(v.dob)) fieldErrors.dob = "Pick a valid date.";
  if (Object.keys(fieldErrors).length) return { error: "Please check the highlighted fields.", fieldErrors };
  if (!hasSupabaseEnv()) return { error: "We could not send your request right now. Please call or WhatsApp us." };

  // One readable block per section, skipping empty answers.
  const lines: string[] = [];
  for (const g of PROFILE_GROUPS) {
    const filled = g.fields.filter((x) => !["name", "phone", "email"].includes(x.name) && v[x.name]);
    if (!filled.length) continue;
    lines.push(`■ ${g.title}`);
    for (const x of filled) lines.push(`${x.label}: ${v[x.name]}`);
  }
  let message = lines.join("\n");
  if (message.length > 2000) message = `${message.slice(0, 1990)}…`;

  const { error } = await createPublicClient().from("leads").insert({
    source: "study_abroad",
    full_name: v.name,
    phone: v.phone,
    email: v.email || null,
    city: v.address ? v.address.slice(0, 80) : null,
    interested_in: `Study abroad: ${v.country} · ${v.target_level}`.slice(0, 120),
    message,
  });
  if (error) {
    console.error("[study-abroad] request failed:", error.message);
    return { error: "Something went wrong. Please try again or WhatsApp us." };
  }
  return { ok: true };
}
