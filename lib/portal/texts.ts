/** Wording an admin changed in the portal: original text → new text ("" hides it). Kept in site_settings. */
export const PORTAL_TEXTS_KEY = "portal_texts";
export type PortalTexts = Record<string, string>;

/** Database texts an admin may change with a pen, and how long each may be. `option:N` on set_questions is one answer option. */
export const EDITABLE_ROWS: Record<string, Record<string, number>> = {
  portal_mock_tests: { title: 150, category: 60 },
  practice_sets: { title: 160, instructions: 600 },
  set_questions: { prompt: 3000, group_instructions: 600 },
  vocab_words: { word: 80, ipa: 80, meaning: 400, bangla: 200, example: 400, topic: 60 },
};
export type RowTable = keyof typeof EDITABLE_ROWS & string;
/** Texts that may not be left empty. */
export const REQUIRED = ["title", "prompt", "word", "bangla"];

export type TextChange =
  | { kind: "ui"; key: string; value: string | null }
  | { kind: "row"; table: string; id: string; field: string; value: string };
