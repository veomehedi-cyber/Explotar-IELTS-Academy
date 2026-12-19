// Shapes returned by the portal_attempt_paper / portal_result RPCs.
import type { QuestionType } from "./questions";

export type Skill = "listening" | "reading" | "writing" | "speaking";
export const SKILLS: Skill[] = ["listening", "reading", "writing", "speaking"];
export const SKILL_LABEL: Record<Skill, string> = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
export const PART_LABEL: Record<Skill, string> = { listening: "Section", reading: "Passage", writing: "Task", speaking: "Part" };
export const SKILL_COLOR: Record<Skill, string> = { listening: "bg-sky-500", reading: "bg-emerald-500", writing: "bg-orange-500", speaking: "bg-pink-500" };
export const SKILL_TEXT: Record<Skill, string> = { listening: "text-sky-600", reading: "text-emerald-600", writing: "text-orange-600", speaking: "text-pink-600" };

export type PaperQuestion = {
  id: string; number: number; type: QuestionType; group_instructions: string | null; prompt: string;
  options: { id: string; label: string }[] | null;
};
export type PaperSet = {
  id: string; skill: Skill; part: number; title: string; level: string; source: string | null;
  instructions: string | null; audio_url: string | null; transcript: string | null; passage: string | null;
  prompt: string | null; image_url: string | null; time_limit_minutes: number | null; min_words: number | null; word_range: string | null;
  questions: PaperQuestion[];
};
export type Answers = Record<string, string | string[]>;
export type Paper = {
  attempt: { id: string; kind: "mock" | "practice"; status: string; started_at: string; answers: Answers; writing: Record<string, string> };
  mock: { id: string; title: string; mode: string; audio_once: boolean; minutes: Record<Skill, number> } | null;
  sets: PaperSet[];
};

export const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);
export const fmtBand = (b: number | null | undefined) => (b == null ? "—" : Number(b).toFixed(1).replace(/\.0$/, ".0"));
