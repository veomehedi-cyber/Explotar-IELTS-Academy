// Admin-managed data for the free tools: vocabulary flashcards and the free assessment.
// The built-in lists in /data are used only if the database cannot be reached.
import { vocabulary as builtInWords, type VocabWord } from "@/data/vocabulary";
import { assessmentCourses as builtInCourses, questions as builtInQuestions } from "@/data/assessment";
import type { AssessmentCourse, Question, Skill } from "@/lib/assessment";
import { load } from "./db";

export async function getVocabulary(): Promise<VocabWord[]> {
  type Row = { id: string; word: string; part_of_speech: string | null; bangla: string; example: string | null };
  const rows = await load<Row[] | null>(
    "vocab_words",
    (db) => db.from("vocab_words").select("id, word, part_of_speech, bangla, example").eq("status", "published").order("sort_order").order("word"),
    null
  );
  if (!rows) return builtInWords;
  return rows.map((r) => ({ id: r.id, word: r.word, pos: r.part_of_speech ?? "", bangla: r.bangla, example: r.example ?? "" }));
}

export async function getAssessment(): Promise<{ courses: AssessmentCourse[]; questions: Question[] }> {
  type CRow = { code: string; title: string; href: string; blurb: string | null; best_for: string | null };
  type QRow = { id: string; topic: string | null; prompt: string; options: unknown };
  const [courses, questions] = await Promise.all([
    load<CRow[] | null>("assessment_courses", (db) => db.from("assessment_courses").select("code, title, href, blurb, best_for").eq("status", "published").order("sort_order"), null),
    load<QRow[] | null>("assessment_questions", (db) => db.from("assessment_questions").select("id, topic, prompt, options").eq("status", "published").order("sort_order"), null),
  ]);
  if (!courses?.length || !questions?.length) return { courses: builtInCourses, questions: builtInQuestions };

  const codes = new Set(courses.map((c) => c.code));
  return {
    courses: courses.map((c) => ({ id: c.code, title: c.title, href: c.href, blurb: c.blurb ?? "", bestFor: c.best_for ?? "" })),
    questions: questions
      .map((q) => ({
        id: q.id,
        topic: q.topic ?? "",
        prompt: q.prompt,
        options: (Array.isArray(q.options) ? q.options : []).map((o: Record<string, unknown>, i: number) => ({
          id: String(i),
          label: String(o.label ?? ""),
          summary: typeof o.summary === "string" && o.summary ? o.summary : undefined,
          points: Object.fromEntries(Object.entries((o.points as Record<string, number>) ?? {}).filter(([k]) => codes.has(k))),
          level: typeof o.level === "number" ? o.level : undefined,
          weak: ["grammar", "speaking", "writing"].includes(String(o.weak)) ? (o.weak as Skill) : undefined,
        })),
      }))
      .filter((q) => q.options.length > 0),
  };
}
