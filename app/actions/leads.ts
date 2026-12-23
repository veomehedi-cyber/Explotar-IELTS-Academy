"use server";

// Server Actions behind the Contact and Free Counseling forms.
// They validate with zod, drop bot submissions silently, and insert into public.leads
// as the anonymous visitor. Row Level Security only lets that role INSERT a 'new' lead;
// it can never read leads back.
import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";
import { readFields, validateLead, type LeadResult, type LeadSource } from "@/lib/validation/lead";

// A human needs a moment to fill in a form. Anything faster than this is treated as a bot.
const MIN_FILL_MS = 2000;
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 2;

function looksLikeBot(formData: FormData): boolean {
  // 1. Honeypot: a field real visitors never see. Bots fill every field they find.
  const trap = formData.get("website");
  if (typeof trap === "string" && trap.trim() !== "") return true;

  // 2. Timing: the form stamps the time it was shown.
  const startedAt = Number(formData.get("startedAt"));
  if (Number.isFinite(startedAt) && startedAt > 0) {
    const elapsed = Date.now() - startedAt;
    if (elapsed < MIN_FILL_MS) return true;
    if (elapsed > MAX_AGE_MS) return false; // stale tab: fine, just not suspicious
  }
  return false;
}

async function saveLead(source: LeadSource, formData: FormData): Promise<LeadResult> {
  // Bots get a normal-looking "success" so they do not learn what tripped the filter.
  if (looksLikeBot(formData)) return { ok: true };

  const checked = validateLead(source, readFields(formData));
  if (!checked.ok) {
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors: checked.fieldErrors };
  }
  if (!hasSupabaseEnv()) {
    console.error("[leads] Supabase env vars are not set");
    return { ok: false, error: "We could not send your message right now. Please call or WhatsApp us." };
  }

  const { name, phone, email, interest, message } = checked.data;
  try {
    const { error } = await createPublicClient().from("leads").insert({
      source,
      full_name: name,
      phone,
      email: email ?? null,
      interested_in: interest,
      message: message ?? null,
      // status and admin_notes are left out on purpose: the database default ('new') applies,
      // and the RLS policy rejects anything else from a visitor.
    });
    if (error) {
      console.error("[leads] insert failed:", error.message);
      if (error.code === "54000") return { ok: false, error: "We already have several requests from this number. Please wait a while, or call or WhatsApp us." };
      return { ok: false, error: "Something went wrong while sending. Please try again or WhatsApp us." };
    }
  } catch (err) {
    console.error("[leads] unexpected error:", err);
    return { ok: false, error: "Something went wrong while sending. Please try again or WhatsApp us." };
  }
  return { ok: true };
}

export async function submitContactLead(formData: FormData): Promise<LeadResult> {
  return saveLead("contact", formData);
}

export async function submitCounselingLead(formData: FormData): Promise<LeadResult> {
  return saveLead("counseling", formData);
}
