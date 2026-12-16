"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";

/** Saves (or clears) a student's result for one practice test. Row-level security limits this to approved students and their own rows. */
export async function savePracticeResult(form: FormData) {
  const { supabase, user } = await requireUser("/dashboard/practice");
  const testId = String(form.get("test_id") ?? "");
  const intent = String(form.get("intent") ?? "save");
  const module = String(form.get("module") ?? "listening");

  if (intent === "clear") {
    await supabase.from("practice_progress").delete().eq("user_id", user.id).eq("test_id", testId);
  } else {
    const raw = String(form.get("raw_score") ?? "").trim();
    const score = raw === "" ? null : Math.max(0, Math.min(40, Math.round(Number(raw))));
    await supabase.from("practice_progress").upsert(
      { user_id: user.id, test_id: testId, raw_score: Number.isFinite(score as number) ? score : null, done_at: new Date().toISOString() },
      { onConflict: "user_id,test_id" }
    );
  }
  revalidatePath("/dashboard/practice");
  revalidatePath(`/dashboard/practice?module=${module}`);
}
