"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/auth/session";

/** Saves a teacher's marking: m_<question id> = "1" (right) / "0" (wrong), k_<question id> = correct answer (optional). */
export async function markAttempt(f: FormData) {
  const { supabase } = await requireTeacher("/admin/mock-test/results");
  const id = String(f.get("attempt") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const marks: Record<string, boolean> = {};
  const keys: Record<string, string> = {};
  for (const [k, v] of f.entries()) {
    if (k.startsWith("m_")) marks[k.slice(2)] = v === "1";
    if (k.startsWith("k_") && String(v).trim()) keys[k.slice(2)] = String(v).trim().slice(0, 300);
  }
  const { error } = await supabase.rpc("portal_mark", { p_attempt: id, p_marks: marks, p_keys: keys });
  if (error) redirect(`/admin/mock-test/results/${id}?error=1`);
  // Writing / Speaking: bands and comments.
  if (f.get("has_review")) {
    const band = (k: string) => { const v = String(f.get(k) ?? "").trim(); return v === "" ? null : Number(v); };
    const comments: Record<string, string> = {};
    for (const [k, v] of f.entries()) if (k.startsWith("c_") && String(v).trim()) comments[k.slice(2)] = String(v).trim().slice(0, 4000);
    const r = await supabase.rpc("portal_review", { p_attempt: id, p_writing: band("writing_band"), p_speaking: band("speaking_band"), p_comments: comments });
    if (r.error) redirect(`/admin/mock-test/results/${id}?error=1`);
  }
  revalidatePath("/admin/mock-test/results");
  revalidatePath("/mock-test", "layout");
  redirect(`/admin/mock-test/results?marked=1`);
}
