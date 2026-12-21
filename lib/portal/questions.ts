// IELTS question types used by practice sets, and how their answers are written by the admin.

export const QUESTION_TYPES = {
  blanks: { label: "Gap fill (notes / table / form)", options: false },
  sentence_completion: { label: "Sentence / summary completion", options: false },
  short_answer: { label: "Short answer", options: false },
  map_labelling: { label: "Map / diagram labelling", options: true },
  mcq_single: { label: "Multiple choice (one answer)", options: true },
  mcq_multiple: { label: "Multiple choice (two or more answers)", options: true },
  tfng: { label: "True / False / Not Given", options: false },
  ynng: { label: "Yes / No / Not Given", options: false },
  matching: { label: "Matching (information, features, endings)", options: true },
  heading_matching: { label: "Matching headings", options: true },
  speaking_question: { label: "Speaking question (no marking)", options: false },
} as const;

export type QuestionType = keyof typeof QUESTION_TYPES;
export const QUESTION_TYPE_KEYS = Object.keys(QUESTION_TYPES) as QuestionType[];

export type SetQuestion = {
  id: string; number: number; type: QuestionType; group_instructions: string | null; prompt: string;
  options: { id: string; label: string }[] | null; answers: string[]; explanation: string | null;
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Option lines → [{id, label}]. A line may start with its own id: "A. text", "iv) text", "B: text". */
export function parseOptions(lines: string[]): { id: string; label: string }[] {
  const opts = parseOptionLines(lines);
  // A list of roman numerals (i, ii, iii, iv, v…) stays lower case, even the one-letter ones.
  const roman = opts.length > 1 && opts.every((o) => /^[ivxlc]+$/i.test(o.id)) && opts.some((o) => o.id.length > 1);
  return roman ? opts.map((o) => ({ ...o, id: o.id.toLowerCase() })) : opts;
}

function parseOptionLines(lines: string[]): { id: string; label: string }[] {
  return lines.map((l) => l.trim()).filter(Boolean).slice(0, 26).map((line, i) => {
    const m = line.match(/^([A-Z]|[ivxlc]{1,6})[.):]\s+(.+)$/i);
    if (!m) return { id: LETTERS[i], label: line };
    // Single letters are option letters (A, B…); longer ids are roman numerals for headings (i, ii, iv…).
    return { id: m[1].length === 1 ? m[1].toUpperCase() : m[1].toLowerCase(), label: m[2].trim() };
  });
}

/**
 * Checks one question. Answers: one accepted answer per entry; spelling variants with "|"
 * ("colour|color"). Returns cleaned values or an error message.
 */
export function checkQuestion(type: string, options: { id: string; label: string }[], answers: string[]):
  { answers?: string[]; error?: string } {
  if (!(QUESTION_TYPE_KEYS as string[]).includes(type)) return { error: "Choose a question type." };
  const t = type as QuestionType;
  const list = answers.flatMap((a) => a.split("|")).map((a) => a.trim()).filter(Boolean);
  if (t === "speaking_question") return { answers: [] };
  if (!list.length) return { error: "Add the correct answer." };
  if (t === "tfng" || t === "ynng") {
    const allowed = t === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
    const v = list[0].toUpperCase().replace(/^NG$/, "NOT GIVEN").replace(/^T$/, "TRUE").replace(/^F$/, "FALSE").replace(/^Y$/, "YES").replace(/^N$/, "NO");
    if (!allowed.includes(v)) return { error: `Answer must be ${allowed.join(", ")}.` };
    return { answers: [v] };
  }
  if (QUESTION_TYPES[t].options) {
    if (options.length < 2) return { error: "Add at least two options, one per line." };
    const ids = options.map((o) => o.id.toLowerCase());
    const picked = list.flatMap((a) => a.split(/[,\s]+/)).filter(Boolean);
    const bad = picked.find((p) => !ids.includes(p.toLowerCase()));
    if (bad) return { error: `“${bad}” is not one of the option letters (${options.map((o) => o.id).join(", ")}).` };
    if (t !== "mcq_multiple" && picked.length !== 1) return { error: "Give exactly one correct option." };
    if (t === "mcq_multiple" && picked.length < 2) return { error: "Give two or more correct options, e.g. B, D." };
    return { answers: picked.map((p) => options[ids.indexOf(p.toLowerCase())].id) };
  }
  // Typed answers keep every variant.
  return { answers: Array.from(new Set(list)).slice(0, 20) };
}
