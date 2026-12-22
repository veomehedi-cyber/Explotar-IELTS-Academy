// Daily vocabulary: which words a student sees today, and the review schedule (Leitner boxes).
export type VocabCard = {
  id: string; word: string; part_of_speech: string | null; ipa: string | null; meaning: string | null;
  bangla: string; example: string | null; topic: string | null; level: string | null;
};
export const VOCAB_COLUMNS = "id, word, part_of_speech, ipa, meaning, bangla, example, topic, level";
export const WORDS_PER_DAY = 10;

/** Today's date in Dhaka as YYYY-MM-DD. */
export const dhakaToday = (d = new Date()) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

/** Day number since 1 Jan 2026 (Dhaka) — the same for every student, so everyone gets the same daily words. */
export function dayNumber(date = dhakaToday()): number {
  return Math.floor((Date.parse(`${date}T00:00:00Z`) - Date.parse("2026-01-01T00:00:00Z")) / 864e5);
}

/** The slice of the (ordered) word list for a given day; wraps around when the list ends. */
export function wordsForDay<T>(all: T[], day = dayNumber()): T[] {
  if (!all.length) return [];
  const start = ((day * WORDS_PER_DAY) % all.length + all.length) % all.length;
  return Array.from({ length: Math.min(WORDS_PER_DAY, all.length) }, (_, i) => all[(start + i) % all.length]);
}

/** Days until the next review for each box (box 6 = known). */
export const BOX_DAYS = [0, 1, 2, 4, 8, 16, 30];

export function nextReview(box: number, knew: boolean, today = dhakaToday()) {
  const newBox = knew ? Math.min(6, box + 1) : 1;
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (knew ? BOX_DAYS[newBox] : 1));
  return { box: newBox, next_review: d.toISOString().slice(0, 10), status: newBox >= 5 ? "known" : "learning" };
}

/** What an admin can change on a word with the pen. */
export const wordPen = (w: VocabCard) => ({
  table: "vocab_words" as const, id: w.id, title: `Edit “${w.word}”`,
  fields: [{ field: "word", label: "Word", value: w.word }, { field: "ipa", label: "Pronunciation", value: w.ipa }, { field: "meaning", label: "Meaning", value: w.meaning, long: true },
    { field: "bangla", label: "Bangla", value: w.bangla }, { field: "example", label: "Example", value: w.example, long: true }, { field: "topic", label: "Topic", value: w.topic }],
});
