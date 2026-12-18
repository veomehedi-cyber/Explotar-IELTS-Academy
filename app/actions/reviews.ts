"use server";

import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";

export type ReviewResult = { ok?: boolean; error?: string };

/** A student's review from a course page. It is saved as a draft until an admin publishes it. */
export async function submitReview(_: ReviewResult, form: FormData): Promise<ReviewResult> {
  // Honeypot and a minimum fill time keep simple bots out; they get a normal-looking success.
  if (String(form.get("website") ?? "").trim()) return { ok: true };
  const started = Number(form.get("startedAt"));
  if (Number.isFinite(started) && started > 0 && Date.now() - started < 3000) return { ok: true };

  const name = String(form.get("name") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const rating = Number(form.get("rating"));
  const courseId = String(form.get("courseId") ?? "") || null;
  if (name.length < 2) return { error: "Please enter your name." };
  if (!(rating >= 1 && rating <= 5)) return { error: "Please choose a star rating." };
  if (body.length < 10) return { error: "Please write at least 10 characters." };
  if (body.length > 1500) return { error: "Please keep your review under 1500 characters." };
  if (!hasSupabaseEnv()) return { error: "We could not send your review right now. Please try again later." };

  const { error } = await createPublicClient().rpc("submit_review", { p_name: name, p_rating: rating, p_body: body, p_course_id: courseId });
  if (error) {
    console.error("[reviews] submit failed:", error.message);
    return { error: error.code === "54000" || error.code === "22023" ? error.message : "Something went wrong. Please try again." };
  }
  return { ok: true };
}
