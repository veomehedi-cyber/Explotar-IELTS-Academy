"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/auth/session";
import { checkQuestion, QUESTION_TYPE_KEYS } from "@/lib/portal/questions";
import { sanitizeRichText } from "@/lib/sanitize";
import { hasOptions, isMarked, type EditTest } from "@/lib/portal/test-draft";

const UUID = /^[0-9a-f-]{36}$/i;
const PARTS = { listening: 4, reading: 3, writing: 2, speaking: 3 } as const;
const UNIT = { listening: "Part", reading: "Passage", writing: "Task", speaking: "Part" } as const;

/**
 * Tests with an answer for every Listening / Reading question are marked the moment a student submits;
 * a test with a missing answer waits for a teacher. Sets can be shared, so every test using them is updated.
 */
async function refreshMarking(db: SupabaseClient, setIds: string[]) {
  const { data: used } = await db.from("portal_mock_items").select("mock_id").in("set_id", setIds);
  for (const mockId of Array.from(new Set((used ?? []).map((u) => u.mock_id as string)))) {
    const [{ data: mock }, { data: items }] = await Promise.all([
      db.from("portal_mock_tests").select("manual_marking").eq("id", mockId).maybeSingle(),
      db.from("portal_mock_items").select("practice_sets(skill, set_questions(type, answers))").eq("mock_id", mockId)
        .returns<{ practice_sets: { skill: "reading"; set_questions: { type: string; answers: string[] }[] } | null }[]>(),
    ]);
    const missing = (items ?? []).some((i) => i.practice_sets?.set_questions.some((q) => isMarked(i.practice_sets!.skill, q) && !q.answers?.length));
    // Essays and recordings always need a teacher, so a test without marked questions stays as it is.
    const marked = (items ?? []).some((i) => i.practice_sets?.set_questions.some((q) => isMarked(i.practice_sets!.skill, q)));
    if (mock && marked && mock.manual_marking !== missing) {
      const { error } = await db.from("portal_mock_tests").update({ manual_marking: missing, show_answers: missing ? "after_review" : "after_submit" }).eq("id", mockId);
      if (error) throw new Error(error.message);
    }
  }
}

/** Saves the test editor: a new test (published at once) or changes to an existing one. */
export async function saveTest(t: EditTest): Promise<{ error?: string; question?: number }> {
  const { supabase } = await requireAdmin("/mock-test/mock-tests");
  const media = `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/media/`;
  const title = String(t?.title ?? "").trim().slice(0, 150);
  if (title.length < 2) return { error: "Give the test a title." };
  const level = ["easy", "medium", "hard"].includes(t.level) ? t.level : "medium";
  if (!Array.isArray(t.sets) || !t.sets.length || t.sets.length > 14) return { error: "This test has no parts." };
  if (t.mockId && !UUID.test(t.mockId)) return { error: "This test no longer exists." };
  const isNew = !t.sets.some((s) => s.id);

  // Check everything first, so nothing is half-saved.
  const ready: { id?: string; set: Record<string, unknown>; qs: { id?: string; row: Record<string, unknown> }[] }[] = [];
  for (const s of t.sets) {
    if (!(s.skill in PARTS) || (s.id && !UUID.test(s.id)) || (!isNew && !s.id)) return { error: "This test could not be read. Reload the page and try again." };
    const name = `${UNIT[s.skill]} ${s.part}`;
    const html = sanitizeRichText(String(s.html ?? ""));
    const empty = !html.replace(/<[^>]*>/g, "").trim();
    if ((s.skill === "reading" || s.skill === "writing") && empty) return { error: `${name} has no text.` };
    if (s.skill === "speaking" && empty && !s.questions.length) return { error: `${name} has no questions.` };
    if (s.skill === "listening" && !s.audio && empty) return { error: "Add the recording (MP3) for this listening test." };
    if (s.audio && isNew && !s.audio.startsWith(media)) return { error: "Upload the recording again." };
    const seen = new Set<number>();
    const qs: (typeof ready)[number]["qs"] = [];
    for (const q of s.questions ?? []) {
      const n = Number(q.number);
      const bad = (error: string) => ({ error: `Question ${n}: ${error}`, question: n });
      if (!Number.isInteger(n) || n < 1 || n > 200 || seen.has(n)) return bad("this number is used twice.");
      seen.add(n);
      if (!(QUESTION_TYPE_KEYS as string[]).includes(q.type)) return bad("choose a question type.");
      if (!String(q.prompt ?? "").trim()) return bad("the question text is empty.");
      const options = (q.options ?? []).filter((o) => o?.id && String(o.label ?? "").trim()).map((o) => ({ id: String(o.id).slice(0, 6), label: String(o.label).trim().slice(0, 400) }));
      if (hasOptions(q.type) && options.length < 2) return bad("add at least two options.");
      let answers = (q.answers ?? []).map((a) => String(a).trim().slice(0, 300)).filter(Boolean);
      if (isMarked(s.skill, q) && answers.length) {
        const c = checkQuestion(q.type, options, answers);
        if (c.error) return bad(c.error);
        answers = c.answers ?? [];
      }
      const e = q.evidence;
      const evidence = e && typeof e.text === "string" && e.text.trim() && e.text.length <= 1500 && Number.isInteger(e.start) && e.start >= 0 ? { text: e.text, start: e.start } : null;
      qs.push({ id: q.id && UUID.test(q.id) ? q.id : undefined, row: { number: n, type: q.type, prompt: String(q.prompt).trim().slice(0, 3000), options: options.length ? options : null, answers, group_instructions: String(q.group ?? "").trim().slice(0, 600) || null, evidence } });
    }
    const text = s.skill === "reading" ? { passage: html } : s.skill === "listening" ? { transcript: empty ? null : html } : { prompt: empty ? null : html };
    const part = Math.min(PARTS[s.skill], Math.max(1, Number(s.part) || 1));
    ready.push({
      id: s.id, qs,
      set: {
        title: String(s.title ?? "").trim().slice(0, 160) || name, image_url: s.image || null, ...text, ...(s.skill === "listening" ? { audio_url: s.audio } : {}),
        ...(isNew ? { skill: s.skill, part, level, source: "Imported PDF", exam_type: "academic", status: "published",
          ...(s.skill === "writing" ? { min_words: part === 1 ? 150 : 250, time_limit_minutes: part === 1 ? 20 : 40 } : {}) } : {}),
      },
    });
  }

  const setIds: string[] = [];
  const undo = async (msg: string) => { if (isNew && setIds.length) await supabase.from("practice_sets").delete().in("id", setIds); return { error: msg }; };
  for (const { id, set, qs } of ready) {
    let setId = id;
    if (setId) {
      const { data, error } = await supabase.from("practice_sets").update(set).eq("id", setId).select("id");
      if (error || !data?.length) return { error: `“${set.title}” could not be saved. Please try again.` };
      // Questions removed in the editor.
      const keep = qs.flatMap((q) => (q.id ? [q.id] : []));
      const { data: old } = await supabase.from("set_questions").select("id").eq("set_id", setId);
      const gone = (old ?? []).map((o) => o.id as string).filter((x) => !keep.includes(x));
      if (gone.length) { const { error: de } = await supabase.from("set_questions").delete().in("id", gone); if (de) return { error: "A question could not be removed. Please try again." }; }
    } else {
      const { data, error } = await supabase.from("practice_sets").insert(set).select("id").single();
      if (error) return undo("Could not save the test. Please try again.");
      setId = data.id as string;
      setIds.push(setId);
    }
    const old = qs.filter((q) => q.id).map((q) => ({ id: q.id, set_id: setId, ...q.row }));
    const fresh = qs.filter((q) => !q.id).map((q) => ({ set_id: setId, ...q.row }));
    for (const r of [old.length ? await supabase.from("set_questions").upsert(old) : null, fresh.length ? await supabase.from("set_questions").insert(fresh) : null]) {
      if (r?.error) return undo("Could not save the questions. Please try again.");
    }
  }

  const skill = t.sets[0].skill;
  if (isNew) {
    const minutes = { listening: { listening_minutes: 30, audio_once: true }, reading: { reading_minutes: 60 }, writing: { writing_minutes: 60 }, speaking: { speaking_minutes: 15 } }[skill];
    const manual = skill === "writing" || skill === "speaking" || ready.some((r) => r.qs.some((q) => !(q.row.answers as string[]).length));
    const { data: m, error } = await supabase.from("portal_mock_tests").insert({
      title, mode: "sectional", skill, level, exam_type: "academic", status: "published", sort_order: -1, ...minutes,
      manual_marking: manual, show_answers: manual ? "after_review" : "after_submit", description: "Imported from PDF.",
    }).select("id").single();
    if (error) return undo("Could not create the test. Please try again.");
    const { error: ie } = await supabase.from("portal_mock_items").insert(setIds.map((set_id, position) => ({ mock_id: m.id, set_id, position })));
    if (ie) { await supabase.from("portal_mock_tests").delete().eq("id", m.id); return undo("Could not create the test. Please try again."); }
  } else {
    if (t.mockId) { const { error } = await supabase.from("portal_mock_tests").update({ title, level }).eq("id", t.mockId); if (error) return { error: "The parts were saved, but not the title. Please try again." }; }
    try { await refreshMarking(supabase, ready.map((r) => r.id!)); } catch { return { error: "Saved, but the marking setting could not be updated. Press Save again." }; }
  }
  revalidatePath("/mock-test", "layout");
  return {};
}
