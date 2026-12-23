"use server";

import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";
import { getProfileForm } from "@/lib/content/study-abroad-form";
import { visibleGroups } from "@/lib/validation/study-abroad";

export type BookingResult = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const PHONE = /^\+?[0-9\s-]{8,16}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Study abroad profile + counselling request. Saved as a lead (source: study_abroad) with the full profile in the message. */
export async function bookCounselling(_: BookingResult, f: FormData): Promise<BookingResult> {
  if (String(f.get("website") ?? "").trim()) return { ok: true }; // honeypot
  const started = Number(f.get("startedAt"));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 4000) return { ok: true };

  // Validate against the form the admin has published right now.
  const groups = visibleGroups(await getProfileForm());
  const fields = groups.flatMap((g) => g.fields);

  const v: Record<string, string> = {};
  for (const field of fields) {
    let x = String(f.get(field.name) ?? "").replace(/\s+/g, " ").trim().slice(0, field.max ?? 150);
    if (field.options && x && !field.options.includes(x)) x = "";
    v[field.name] = x;
  }

  const fieldErrors: Record<string, string> = {};
  for (const field of fields) {
    const x = v[field.name];
    if (field.required && !x) fieldErrors[field.name] = `Please fill in “${field.label}”.`;
    else if (x && field.type === "tel" && !PHONE.test(x)) fieldErrors[field.name] = "Enter a valid phone number.";
    else if (x && field.type === "email" && !EMAIL.test(x)) fieldErrors[field.name] = "Enter a valid email address.";
    else if (x && field.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(x)) fieldErrors[field.name] = "Pick a valid date.";
    else if (x && field.type === "number" && !/^-?\d+(\.\d+)?$/.test(x)) fieldErrors[field.name] = "Enter a number.";
  }
  if (v.name !== undefined && v.name && v.name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (Object.keys(fieldErrors).length) return { error: "Please check the highlighted fields.", fieldErrors };
  if (!hasSupabaseEnv()) return { error: "We could not send your request right now. Please call or WhatsApp us." };

  // One readable block per section, skipping empty answers.
  const lines: string[] = [];
  for (const g of groups) {
    const filled = g.fields.filter((x) => !["name", "phone"].includes(x.name) && v[x.name]);
    if (!filled.length) continue;
    lines.push(`■ ${g.title}`);
    for (const x of filled) lines.push(`${x.label}: ${v[x.name]}`);
  }
  let message = lines.join("\n");
  if (message.length > 2000) message = `${message.slice(0, 1990)}…`;

  const email = v.email || fields.filter((x) => x.type === "email").map((x) => v[x.name]).find(Boolean) || "";
  const interest = ["Study abroad", [v.country, v.target_level].filter(Boolean).join(" · ")].filter(Boolean).join(": ");

  const { error } = await createPublicClient().from("leads").insert({
    source: "study_abroad",
    full_name: v.name,
    phone: v.phone,
    email: email ? email.slice(0, 254) : null,
    city: v.address ? v.address.slice(0, 80) : null,
    interested_in: interest.slice(0, 120),
    message,
  });
  if (error) {
    console.error("[study-abroad] request failed:", error.message);
    if (error.code === "54000") return { error: "We already have several requests from this number. Please wait a while, or call or WhatsApp us." };
    return { error: "Something went wrong. Please try again or WhatsApp us." };
  }
  return { ok: true };
}
