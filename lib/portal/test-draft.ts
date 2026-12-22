import type { Evidence } from "./text-marks";
import type { Skill } from "./paper";
import type { DraftTest } from "./pdf-import";
import { QUESTION_TYPES, type QuestionType } from "./questions";

/** A whole test as the editor holds it (new from a PDF, or loaded from the database). */
export type EditQuestion = { id?: string; number: number; type: QuestionType; prompt: string; options: { id: string; label: string }[]; answers: string[]; group: string; evidence: Evidence | null };
export type EditSet = { id?: string; skill: Skill; part: number; title: string; html: string; image: string | null; audio: string | null; questions: EditQuestion[] };
export type EditTest = { mockId?: string; title: string; level: string; sets: EditSet[] };

export const isMarked = (skill: Skill, q: { type: string }) => (skill === "listening" || skill === "reading") && q.type !== "speaking_question";
export const hasOptions = (t: QuestionType) => QUESTION_TYPES[t]?.options;
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function fromPdf(d: DraftTest, skill: Skill, title: string): EditTest {
  return {
    title, level: "medium",
    sets: d.passages.map((p) => ({
      skill, part: p.part, title: p.title, html: p.paragraphs.map((t) => `<p>${esc(t)}</p>`).join("\n"), image: p.image ?? null, audio: null,
      questions: p.questions.map((q) => ({ number: q.number, type: q.type, prompt: q.prompt, options: q.options, answers: [], group: q.group, evidence: null })),
    })),
  };
}
