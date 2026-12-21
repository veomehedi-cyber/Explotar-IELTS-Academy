import type { SupabaseClient } from "@supabase/supabase-js";
import { QUESTION_TYPES, type QuestionType } from "./questions";

/**
 * What still has to be filled in before a practice set or a portal mock test can go live.
 * `field` names a form field to mark red; `href` jumps to the place to fix it.
 */
export type PublishIssue = { text: string; field?: string; href?: string };

const PART: Record<string, string> = { listening: "Section", reading: "Passage", writing: "Task", speaking: "Part" };
const plain = (html: string | null | undefined) => (html ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

type SetRow = { id: string; title: string | null; skill: string; part: number; audio_url: string | null; transcript: string | null; passage: string | null; prompt: string | null };
type QRow = { number: number; type: QuestionType; prompt: string | null; options: unknown[] | null; answers: string[] | null };

export function setIssues(set: SetRow, questions: QRow[], needAnswers = true): PublishIssue[] {
  const out: PublishIssue[] = [];
  if (!set.title?.trim()) out.push({ text: "Give the set a title.", field: "title" });
  if (set.skill === "listening" && !set.audio_url && !plain(set.transcript)) out.push({ text: "Add the audio file (or at least a transcript to read aloud).", field: "audio_url" });
  if (set.skill === "reading" && plain(set.passage).length < 50) out.push({ text: "Write or paste the reading passage.", field: "passage" });
  if (set.skill === "writing" && !plain(set.prompt)) out.push({ text: "Write the task (the question students answer).", field: "prompt" });
  if (set.skill === "speaking" && !plain(set.prompt) && !questions.length) out.push({ text: "Add the cue card or at least one speaking question.", field: "prompt" });
  if ((set.skill === "listening" || set.skill === "reading") && !questions.length) out.push({ text: "Add the questions (below the form).", href: "#questions" });
  for (const q of questions) {
    if (q.type === "speaking_question") continue;
    if (!q.prompt?.trim()) out.push({ text: `Question ${q.number}: the question text is empty.`, href: "#questions" });
    if (needAnswers && !(q.answers ?? []).some((a) => a.trim())) out.push({ text: `Question ${q.number}: add the correct answer.`, href: "#questions" });
    if (QUESTION_TYPES[q.type]?.options && (q.options ?? []).length < 2) out.push({ text: `Question ${q.number}: add the answer options (at least two).`, href: "#questions" });
  }
  return out;
}

export async function checkPracticeSet(db: SupabaseClient, id: string): Promise<PublishIssue[]> {
  const [{ data: set }, { data: qs }] = await Promise.all([
    db.from("practice_sets").select("id, title, skill, part, audio_url, transcript, passage, prompt").eq("id", id).maybeSingle<SetRow>(),
    db.from("set_questions").select("number, type, prompt, options, answers").eq("set_id", id).order("number").returns<QRow[]>(),
  ]);
  if (!set) return [{ text: "This set no longer exists." }];
  return setIssues(set, qs ?? []);
}

/** Checks the test itself, then every set inside it. Returns the ids of draft sets that are ready, so they can go live with it. */
export async function checkMockTest(db: SupabaseClient, id: string): Promise<{ issues: PublishIssue[]; draftSets: string[] }> {
  const { data: mock } = await db.from("portal_mock_tests").select("id, title, mode, skill, manual_marking").eq("id", id).maybeSingle();
  if (!mock) return { issues: [{ text: "This test no longer exists." }], draftSets: [] };
  const issues: PublishIssue[] = [];
  if (!mock.title?.trim()) issues.push({ text: "Give the test a title.", field: "title" });
  if (mock.mode === "sectional" && !mock.skill) issues.push({ text: "Choose the skill of this sectional test.", field: "skill" });

  const { data: items } = await db.from("portal_mock_items").select("position, set_id").eq("mock_id", id).order("position");
  const ids = (items ?? []).map((i) => i.set_id);
  if (!ids.length) {
    issues.push({ text: "Choose the sets (sections / passages / tasks / parts) for this test — below the form.", href: "#builder" });
    return { issues, draftSets: [] };
  }
  const [{ data: sets }, { data: qs }] = await Promise.all([
    db.from("practice_sets").select("id, title, skill, part, status, audio_url, transcript, passage, prompt").in("id", ids).returns<(SetRow & { status: string })[]>(),
    db.from("set_questions").select("set_id, number, type, prompt, options, answers").in("set_id", ids).order("number").returns<(QRow & { set_id: string })[]>(),
  ]);
  const draftSets: string[] = [];
  if (mock.mode === "full") {
    for (const sk of ["listening", "reading", "writing", "speaking"]) {
      if (!(sets ?? []).some((s) => s.skill === sk)) issues.push({ text: `No ${sk[0].toUpperCase()}${sk.slice(1)} set yet — a full test needs all four skills.`, href: "#builder" });
    }
  }
  for (const s of sets ?? []) {
    const label = `${s.skill[0].toUpperCase()}${s.skill.slice(1)} ${PART[s.skill]} ${s.part} · ${s.title || "Untitled"}`;
    if (mock.mode === "sectional" && mock.skill && s.skill !== mock.skill) issues.push({ text: `${label}: this is not a ${mock.skill} set — remove it from this test.`, href: "#builder" });
    const own = setIssues(s, (qs ?? []).filter((q) => q.set_id === s.id), !mock.manual_marking);
    if (own.length) issues.push({ text: `${label}: ${own[0].text}${own.length > 1 ? ` (+${own.length - 1} more)` : ""}`, href: `/admin/practice_sets/${s.id}` });
    else if (s.status !== "published") draftSets.push(s.id);
  }
  return { issues, draftSets };
}
