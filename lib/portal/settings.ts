// Mock Test portal settings, controlled by the admin (site_settings key "portal_settings").
import { SECTION_INFO } from "./nav";

export const PORTAL_SETTINGS_KEY = "portal_settings";

/** Correct answers out of 40 → band. Each row: lowest score for that band. */
export type BandRow = { min: number; band: number };

export type PortalSettings = {
  welcome: string;
  notice: string;
  sections: Record<string, boolean>;
  listening: BandRow[];
  readingAcademic: BandRow[];
  readingGeneral: BandRow[];
};

/** Sections a student can see, and which the admin can switch off. */
export const TOGGLE_SECTIONS = ["practice", "mock-tests", "results", "progress", "homework", "grammar", "vocabulary", "tongue-twisters", "typing", "study-guide", "resources"] as const;

const ACADEMIC: BandRow[] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [3, 2]].map(([min, band]) => ({ min, band }));
const GENERAL: BandRow[] = [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [4, 2]].map(([min, band]) => ({ min, band }));

export const PORTAL_DEFAULTS: PortalSettings = {
  welcome: "Practise every IELTS skill and take real-exam mock tests.",
  notice: "",
  sections: Object.fromEntries(TOGGLE_SECTIONS.map((s) => [s, true])),
  listening: ACADEMIC,
  readingAcademic: ACADEMIC,
  readingGeneral: GENERAL,
};

export const sectionTitle = (key: string) => SECTION_INFO[key]?.title ?? key;

/** "39 = 9" lines ↔ rows. */
export const tableToText = (rows: BandRow[]) => rows.map((r) => `${r.min} = ${r.band}`).join("\n");
export function textToTable(text: string): { rows?: BandRow[]; error?: string } {
  const rows: BandRow[] = [];
  for (const line of text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const m = line.match(/^(\d{1,2})\s*(?:[-–]\s*\d{1,2}\s*)?=\s*(\d(?:\.[05])?)$/);
    if (!m) return { error: `“${line}” — write it like  30 = 7  (lowest correct answers = band)` };
    const min = Number(m[1]), band = Number(m[2]);
    if (min > 40 || band > 9) return { error: `“${line}” — scores go up to 40, bands up to 9.` };
    rows.push({ min, band });
  }
  if (!rows.length) return { error: "A band table cannot be empty." };
  return { rows: rows.sort((a, b) => b.min - a.min) };
}

/** Band for a raw score out of 40 (or scaled from a shorter set). */
export function bandFor(table: BandRow[], correct: number, total = 40): number | null {
  if (total <= 0) return null;
  const scaled = Math.round((correct / total) * 40);
  return table.find((r) => scaled >= r.min)?.band ?? 0;
}

export function sanitizePortalSettings(raw: unknown): { value?: PortalSettings; error?: string } {
  if (!raw || typeof raw !== "object") return { error: "Could not read the settings." };
  const r = raw as Record<string, unknown>;
  const sections = Object.fromEntries(TOGGLE_SECTIONS.map((s) => [s, Boolean((r.sections as Record<string, unknown> | undefined)?.[s] ?? true)]));
  const out: PortalSettings = {
    welcome: String(r.welcome ?? "").slice(0, 300),
    notice: String(r.notice ?? "").slice(0, 500),
    sections,
    listening: PORTAL_DEFAULTS.listening, readingAcademic: PORTAL_DEFAULTS.readingAcademic, readingGeneral: PORTAL_DEFAULTS.readingGeneral,
  };
  for (const k of ["listening", "readingAcademic", "readingGeneral"] as const) {
    const t = textToTable(String(r[k] ?? ""));
    if (t.error) return { error: `${k === "listening" ? "Listening" : k === "readingAcademic" ? "Academic Reading" : "General Reading"} table: ${t.error}` };
    out[k] = t.rows!;
  }
  return { value: out };
}
