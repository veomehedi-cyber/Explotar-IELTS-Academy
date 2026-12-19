"use server";

import { redirect } from "next/navigation";
import { requirePortal } from "@/lib/auth/session";
import type { Answers } from "@/lib/portal/paper";

const UUID = /^[0-9a-f-]{36}$/i;

/** Start or resume a mock test / practice set, then open the player. */
export async function startAttempt(form: FormData) {
  const kind = form.get("kind") === "practice" ? "practice" : "mock";
  const id = String(form.get("id") ?? "");
  const { supabase } = await requirePortal("/mock-test");
  if (!UUID.test(id)) redirect("/mock-test");
  const { data, error } = await supabase.rpc("portal_start", { p_kind: kind, p_id: id });
  if (error) {
    const back = kind === "mock" ? "/mock-test/mock-tests" : "/mock-test/practice";
    redirect(`${back}?error=${encodeURIComponent(error.message.slice(0, 160))}`);
  }
  redirect(`/mock-test/attempt/${data}`);
}

/** Autosave from the player. */
export async function saveAttempt(id: string, answers: Answers, writing: Record<string, string>) {
  if (!UUID.test(id)) return { ok: false };
  const { supabase } = await requirePortal("/mock-test");
  const { error } = await supabase.rpc("portal_save", { p_attempt: id, p_answers: answers, p_writing: writing });
  return { ok: !error };
}

/** Final submit: save the last answers, mark on the server, show the result. */
export async function submitAttempt(id: string, answers: Answers, writing: Record<string, string>) {
  if (!UUID.test(id)) return { error: "Unknown attempt." };
  const { supabase } = await requirePortal("/mock-test");
  await supabase.rpc("portal_save", { p_attempt: id, p_answers: answers, p_writing: writing });
  const { error } = await supabase.rpc("portal_submit", { p_attempt: id });
  if (error) return { error: "Could not submit. Check your internet and try again." };
  redirect(`/mock-test/results/${id}`);
}
