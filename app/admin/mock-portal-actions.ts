"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { checkQuestion, parseOptions, QUESTION_TYPE_KEYS } from "@/lib/portal/questions";
import { PORTAL_SETTINGS_KEY, sanitizePortalSettings } from "@/lib/portal/settings";
import type { DraftPassage } from "@/lib/portal/pdf-import";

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

/* ---------------- PDF import (Reading) ---------------- */

type ImportQuestion = { number: number; type: string; prompt: string; options: { id: string; label: string }[]; answer: string; group: string };
type ImportPassage = { part: number; title: string; paragraphs: string[]; questions: ImportQuestion[]; image?: string };
export type ImportPayload = { title: string; level: string; status: "draft" | "published"; makeMock: boolean; passages: ImportPassage[]; manual?: boolean;
  /** Listening: the recording(s), one for the whole test or one per part (public media URLs). */
  skill?: "reading" | "listening" | "writing" | "speaking"; audio?: string[] };

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Saves a checked PDF import: one practice set per passage, its questions, and (optionally) a sectional Reading test. */
export async function importReadingTest(payload: ImportPayload): Promise<{ error?: string; href?: string }> {
  const { supabase } = await requireAdmin("/admin/mock-test/import");
  const title = String(payload?.title ?? "").trim().slice(0, 150);
  const level = ["easy", "medium", "hard"].includes(payload?.level) ? payload.level : "medium";
  const status = payload?.status === "published" ? "published" : "draft";
  const passages = Array.isArray(payload?.passages) ? payload.passages.slice(0, 4) : [];
  const skill = (["listening", "writing", "speaking"] as const).find((k) => k === payload?.skill) ?? "reading";
  const media = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") + "/storage/v1/object/public/media/";
  const audio = (Array.isArray(payload?.audio) ? payload.audio : []).map(String).filter((u) => u.startsWith(media)).slice(0, 4);
  if (skill === "listening" && !audio.length) return { error: "Add the recording (MP3) for this listening test." };
  if (title.length < 2) return { error: "Give the test a title." };
  if (!passages.length) return { error: "Nothing to save — no passages were found." };

  // Check everything first, so nothing is half-saved.
  const prepared: { set: Record<string, unknown>; questions: Record<string, unknown>[] }[] = [];
  for (const p of passages) {
    const qs: Record<string, unknown>[] = [];
    const seen = new Set<number>();
    for (const q of p.questions ?? []) {
      const n = Number(q.number);
      if (!Number.isInteger(n) || n < 1 || n > 200 || seen.has(n)) return { error: `Passage ${p.part}: question number ${q.number} is missing or repeated.` };
      seen.add(n);
      if (!String(q.prompt ?? "").trim()) return { error: `Question ${n}: the question text is empty.` };
      const options = (q.options ?? []).filter((o) => o?.id && o?.label).map((o) => ({ id: String(o.id).slice(0, 6), label: String(o.label).slice(0, 400) }));
      const raw = String(q.answer ?? "").trim();
      let answers: string[] = [];
      if (raw) {
        const checked = checkQuestion(q.type, options, raw.split(/\s*\/\s*/));
        if (checked.error) return { error: `Question ${n}: ${checked.error}` };
        answers = checked.answers ?? [];
      } else if (status === "published" && !payload.manual) {
        return { error: `Question ${n} has no answer. Add all answers, or save as draft.` };
      } else if (!(QUESTION_TYPE_KEYS as string[]).includes(q.type)) {
        return { error: `Question ${n}: choose a question type.` };
      }
      qs.push({ number: n, type: q.type, prompt: String(q.prompt).slice(0, 3000), options: options.length ? options : null, answers, group_instructions: String(q.group ?? "").slice(0, 600) || null });
    }
    const paragraphs = (p.paragraphs ?? []).map((t) => String(t).trim()).filter(Boolean);
    if ((skill === "reading" || skill === "writing") && !paragraphs.length) return { error: `${skill === "writing" ? "Task" : "Passage"} ${p.part} has no text.` };
    if (skill === "speaking" && !paragraphs.length && !(p.questions ?? []).length) return { error: `Part ${p.part} has no questions.` };
    const part = Math.min(skill === "listening" ? 4 : skill === "writing" ? 2 : 3, Math.max(1, Number(p.part) || 1));
    const image = typeof p.image === "string" && p.image.startsWith(media) ? p.image : null;
    prepared.push({
      set: {
        skill, part, title: String(p.title || (skill === "listening" ? `Listening Part ${p.part}` : skill === "writing" ? `Writing Task ${p.part}` : skill === "speaking" ? `Speaking Part ${p.part}` : `Reading Passage ${p.part}`)).slice(0, 160),
        ...(skill === "speaking" && paragraphs.length ? { prompt: paragraphs.map((t) => `<p>${esc(t)}</p>`).join("\n") } : {}),
        ...(skill === "writing" ? {
          prompt: paragraphs.map((t) => `<p>${esc(t)}</p>`).join("\n"), image_url: image,
          min_words: part === 1 ? 150 : 250, time_limit_minutes: part === 1 ? 20 : 40,
        } : {}),
        passage: skill === "reading" ? paragraphs.map((t) => `<p>${esc(t)}</p>`).join("\n") : null,
        // One recording for the whole test goes on every part (the player plays it once, straight through).
        audio_url: skill === "listening" ? (audio.length === 1 ? audio[0] : audio[prepared.length] ?? null) : null,
        level, source: "Imported PDF", exam_type: "academic", status,
      },
      questions: qs,
    });
  }

  const setIds: string[] = [];
  for (const { set, questions } of prepared) {
    const { data, error } = await supabase.from("practice_sets").insert(set).select("id").single();
    if (error) return { error: "Could not save a passage. Please try again." };
    setIds.push(data.id);
    if (questions.length) {
      const { error: qe } = await supabase.from("set_questions").insert(questions.map((q) => ({ ...q, set_id: data.id })));
      if (qe) return { error: "Could not save the questions. Please try again." };
    }
  }

  let href = "/admin/practice_sets?saved=1";
  if (payload.makeMock) {
    const { data: m, error } = await supabase.from("portal_mock_tests").insert({
      title, mode: "sectional", skill, level, exam_type: "academic", status, sort_order: -1,
      ...(skill === "listening" ? { listening_minutes: 30, audio_once: true } : skill === "writing" ? { writing_minutes: 60 } : skill === "speaking" ? { speaking_minutes: 15 } : { reading_minutes: 60 }),
      // Teacher-marked tests (no answer key): students see their result after a teacher marks it.
      show_answers: payload.manual ? "after_review" : "never", manual_marking: Boolean(payload.manual),
      description: "Imported from PDF.",
    }).select("id").single();
    if (error) return { error: "Passages saved, but the mock test could not be created. Build it under Mock tests." };
    await supabase.from("portal_mock_items").insert(setIds.map((set_id, position) => ({ mock_id: m.id, set_id, position })));
    href = `/admin/portal_mock_tests/${m.id}?saved=1`;
  }
  revalidatePath("/mock-test", "layout");
  return { href };
}

/** Fills the answers of an imported Reading test automatically (Gemini reads the passages). */
export async function autoAnswers(passages: DraftPassage[]): Promise<{ answers?: Record<number, string>; error?: string }> {
  await requireAdmin();
  const { aiAnswersReady, generateAnswers } = await import("@/lib/portal/ai-answers");
  if (!aiAnswersReady()) return { error: "Automatic answers are not switched on yet (the Gemini key is missing on the server)." };
  if (!Array.isArray(passages) || passages.length > 5) return { error: "Nothing to answer." };
  const clean = passages.map((p) => ({
    part: Number(p.part) || 1, title: String(p.title ?? "").slice(0, 300),
    paragraphs: (p.paragraphs ?? []).map((x) => String(x).slice(0, 6000)).slice(0, 40),
    questions: (p.questions ?? []).slice(0, 60).map((q) => ({ ...q, prompt: String(q.prompt ?? "").slice(0, 1500), group: String(q.group ?? "").slice(0, 1500), options: (q.options ?? []).slice(0, 26) })),
  }));
  try {
    return { answers: await generateAnswers(clean) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Could not get the answers." };
  }
}
