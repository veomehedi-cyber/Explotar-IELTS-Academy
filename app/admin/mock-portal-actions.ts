"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { checkQuestion, parseOptions, QUESTION_TYPE_KEYS } from "@/lib/portal/questions";
import { PORTAL_SETTINGS_KEY, sanitizePortalSettings } from "@/lib/portal/settings";

export type QState = { error?: string; ok?: string };
const UUID = /^[0-9a-f-]{36}$/i;
const t = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

/** Add or edit one question of a practice set. */
export async function saveSetQuestion(_: QState, f: FormData): Promise<QState> {
  const setId = t(f, "set_id");
  const { supabase } = await requireAdmin(`/admin/practice_sets/${setId}`);
  if (!UUID.test(setId)) return { error: "Unknown set." };
  const id = t(f, "id");
  const number = Number(t(f, "number"));
  if (!Number.isInteger(number) || number < 1 || number > 200) return { error: "Question number must be 1–200." };
  const type = t(f, "type");
  const prompt = t(f, "prompt").slice(0, 3000);
  if (!prompt) return { error: "Write the question." };
  const options = parseOptions(lines(t(f, "options")));
  const checked = checkQuestion(type, options, lines(t(f, "answers")));
  if (checked.error) return { error: checked.error };
  const row = {
    set_id: setId, number, type, prompt,
    group_instructions: t(f, "group_instructions").slice(0, 600) || null,
    options: options.length ? options : null,
    answers: checked.answers,
    explanation: t(f, "explanation").slice(0, 2000) || null,
  };
  const res = id && UUID.test(id)
    ? await supabase.from("set_questions").update(row).eq("id", id).eq("set_id", setId)
    : await supabase.from("set_questions").insert(row);
  if (res.error) return { error: "Could not save the question. Please try again." };
  revalidatePath(`/admin/practice_sets/${setId}`);
  return { ok: id ? "Question updated." : `Question ${number} added.` };
}

export async function deleteSetQuestion(f: FormData) {
  const setId = t(f, "set_id");
  const { supabase } = await requireAdmin(`/admin/practice_sets/${setId}`);
  const id = t(f, "id");
  if (UUID.test(id)) await supabase.from("set_questions").delete().eq("id", id).eq("set_id", setId);
  revalidatePath(`/admin/practice_sets/${setId}`);
}

/**
 * Bulk add. One question per line:
 *   number | type | question | options (separated by ;) | answer(s) (variants with || or /)
 * e.g.  5 | blanks | The hotel is on ______ Street | | Hill
 *       8 | mcq_single | Why did she call? | A. to book; B. to cancel; C. to complain | B
 */
export async function bulkAddQuestions(_: QState, f: FormData): Promise<QState> {
  const setId = t(f, "set_id");
  const { supabase } = await requireAdmin(`/admin/practice_sets/${setId}`);
  if (!UUID.test(setId)) return { error: "Unknown set." };
  const group = t(f, "group_instructions").slice(0, 600) || null;
  const rows = [];
  const all = lines(t(f, "bulk"));
  if (!all.length) return { error: "Paste at least one line." };
  if (all.length > 100) return { error: "Add at most 100 questions at a time." };
  for (const [i, line] of all.entries()) {
    const parts = line.split("|").map((p) => p.trim());
    if (parts.length < 3) return { error: `Line ${i + 1}: use  number | type | question | options | answer` };
    const [num, type, prompt, opts = "", ans = ""] = parts;
    const number = Number(num);
    if (!Number.isInteger(number) || number < 1 || number > 200) return { error: `Line ${i + 1}: question number must be 1–200.` };
    if (!(QUESTION_TYPE_KEYS as string[]).includes(type)) return { error: `Line ${i + 1}: unknown type “${type}”. Use one of: ${QUESTION_TYPE_KEYS.join(", ")}` };
    const options = parseOptions(opts.split(";"));
    const checked = checkQuestion(type, options, ans.split("/"));
    if (checked.error) return { error: `Line ${i + 1}: ${checked.error}` };
    rows.push({ set_id: setId, number, type, prompt: prompt.slice(0, 3000), group_instructions: group, options: options.length ? options : null, answers: checked.answers });
  }
  const { error } = await supabase.from("set_questions").insert(rows);
  if (error) return { error: "Could not save. Please try again." };
  revalidatePath(`/admin/practice_sets/${setId}`);
  return { ok: `${rows.length} question${rows.length === 1 ? "" : "s"} added.` };
}

/** Mock test builder: add / remove / reorder the practice sets inside a mock test. */
export async function mockItem(f: FormData) {
  const mockId = t(f, "mock_id");
  const { supabase } = await requireAdmin(`/admin/portal_mock_tests/${mockId}`);
  if (!UUID.test(mockId)) return;
  const action = t(f, "action");
  if (action === "add") {
    const setId = t(f, "set_id");
    if (!UUID.test(setId)) return;
    const { data: last } = await supabase.from("portal_mock_items").select("position").eq("mock_id", mockId).order("position", { ascending: false }).limit(1);
    await supabase.from("portal_mock_items").insert({ mock_id: mockId, set_id: setId, position: (last?.[0]?.position ?? 0) + 1 });
  } else if (action === "remove") {
    const id = t(f, "id");
    if (UUID.test(id)) await supabase.from("portal_mock_items").delete().eq("id", id).eq("mock_id", mockId);
  } else if (action === "up" || action === "down") {
    const id = t(f, "id");
    const { data: items } = await supabase.from("portal_mock_items").select("id, position").eq("mock_id", mockId).order("position");
    const list = items ?? [];
    const i = list.findIndex((x) => x.id === id);
    const j = action === "up" ? i - 1 : i + 1;
    if (i >= 0 && j >= 0 && j < list.length) {
      await supabase.from("portal_mock_items").update({ position: list[j].position }).eq("id", list[i].id);
      await supabase.from("portal_mock_items").update({ position: list[i].position }).eq("id", list[j].id);
    }
  }
  revalidatePath(`/admin/portal_mock_tests/${mockId}`);
}

/** Portal settings: which sections students see, welcome text, band tables. */
export async function savePortalSettings(_: QState, f: FormData): Promise<QState> {
  const { supabase } = await requireAdmin("/admin/mock-test/settings");
  if (f.get("_reset") === "1") {
    await supabase.from("site_settings").delete().eq("key", PORTAL_SETTINGS_KEY);
  } else {
    let raw: unknown;
    try { raw = JSON.parse(t(f, "settings")); } catch { return { error: "Could not read the settings." }; }
    const { value, error } = sanitizePortalSettings(raw);
    if (!value) return { error };
    const res = await supabase.from("site_settings").upsert({ key: PORTAL_SETTINGS_KEY, value, updated_at: new Date().toISOString() });
    if (res.error) return { error: "Could not save. Please try again." };
  }
  revalidatePath("/mock-test", "layout");
  redirect("/admin/mock-test/settings?saved=1");
}
