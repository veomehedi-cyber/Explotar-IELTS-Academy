// Shared helpers for the content loaders in this folder.
import { createPublicClient, hasSupabaseEnv } from "@/lib/supabase/public";

/**
 * Runs a query and returns its rows. On any problem (missing env vars, network error,
 * database error) it logs the reason and returns `fallback`, so a database hiccup shows
 * an empty state instead of a crashed page.
 */
export async function load<T>(
  label: string,
  run: (db: ReturnType<typeof createPublicClient>) => PromiseLike<{ data: T | null; error: { message: string } | null }>,
  fallback: T
): Promise<T> {
  if (!hasSupabaseEnv()) {
    console.error(`[content:${label}] Supabase env vars are not set`);
    return fallback;
  }
  try {
    const { data, error } = await run(createPublicClient());
    if (error) {
      console.error(`[content:${label}] ${error.message}`);
      return fallback;
    }
    return data ?? fallback;
  } catch (err) {
    console.error(`[content:${label}]`, err);
    return fallback;
  }
}

// Pages that use these loaders declare `export const revalidate = 300;` (5 minutes).
// It must be a literal number in each page file; Next.js cannot read it from an import.

export function formatDate(iso: string): string {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function asStringArray(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

export function asObjectArray(v: unknown): Record<string, unknown>[] {
  return Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];
}

export const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
