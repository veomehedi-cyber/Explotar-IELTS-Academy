// IELTS band-score logic. Pure functions with no UI, so they are easy to test.

export type TestType = "academic" | "general";
export type RawModule = "listening" | "reading";

export const MAX_RAW = 40;

// [minimum raw score, band]. Rows are ordered from highest to lowest.
type Row = readonly [minRaw: number, band: number];

// Listening uses the same table for Academic and General Training.
const LISTENING: readonly Row[] = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5],
  [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
];

const READING: Record<TestType, readonly Row[]> = {
  academic: [
    [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5],
    [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0],
  ],
  general: [
    [40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5],
    [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [3, 2], [1, 1], [0, 0],
  ],
};

export function isValidRaw(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= MAX_RAW;
}

/** Writing and Speaking bands are whole or half bands from 0 to 9. */
export function isValidBand(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 9 && Number.isInteger(value * 2);
}

/** Converts a raw score out of 40 to a band. Returns null when the raw score is invalid. */
export function rawToBand(module: RawModule, type: TestType, raw: number): number | null {
  if (!isValidRaw(raw)) return null;
  const rows = module === "listening" ? LISTENING : READING[type];
  const row = rows.find(([min]) => raw >= min);
  return row ? row[1] : null;
}

/** Mean of the given bands, before rounding. */
export function averageBand(bands: readonly number[]): number {
  if (bands.length === 0) return 0;
  return bands.reduce((sum, b) => sum + b, 0) / bands.length;
}

/**
 * Rounds the average of the four bands the IELTS way: to the nearest half band,
 * where an average ending in .25 rounds up to .5 and one ending in .75 rounds up
 * to the next whole band (e.g. 6.25 -> 6.5, 6.75 -> 7.0, 6.125 -> 6.0).
 *
 * Works in "half-band units" so the arithmetic stays exact.
 */
export function overallBand(bands: readonly number[]): number {
  if (bands.length === 0) return 0;
  const units = bands.reduce((sum, b) => sum + Math.round(b * 2), 0);
  return Math.round(units / bands.length) / 2;
}

export function formatBand(band: number): string {
  return band.toFixed(1);
}

export function bandLabel(band: number): string {
  if (band >= 8.5) return "Expert user";
  if (band >= 7.5) return "Very good user";
  if (band >= 6.5) return "Good user";
  if (band >= 5.5) return "Competent user";
  if (band >= 4.5) return "Modest user";
  if (band >= 3.5) return "Limited user";
  return "Needs significant improvement";
}
