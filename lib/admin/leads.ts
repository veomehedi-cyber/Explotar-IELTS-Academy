// Shared lead query for the leads page and the CSV export, so both use the same filters.
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanSearch } from "./search";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "enrolled", "closed"] as const;
export const LEAD_SOURCES = ["contact", "counseling", "study_abroad"] as const;

export type Lead = {
  id: string; source: string; full_name: string; phone: string; email: string | null; city: string | null;
  interested_in: string | null; message: string | null; status: string; admin_notes: string | null; created_at: string;
};

export type LeadFilters = { q: string; status: string; source: string; from: string; to: string };

export function readLeadFilters(p: URLSearchParams | Record<string, string | undefined>): LeadFilters {
  const get = (k: string) => (p instanceof URLSearchParams ? p.get(k) : p[k]) ?? "";
  const date = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
  return {
    q: cleanSearch(get("q")),
    status: (LEAD_STATUSES as readonly string[]).includes(get("status")) ? get("status") : "",
    source: (LEAD_SOURCES as readonly string[]).includes(get("source")) ? get("source") : "",
    from: date(get("from")),
    to: date(get("to")),
  };
}

export function leadQuery(db: SupabaseClient, f: LeadFilters, opts: { count?: boolean } = {}) {
  let q = db.from("leads").select("*", opts.count ? { count: "exact" } : undefined).order("created_at", { ascending: false });
  if (f.q) q = q.or(["full_name", "phone", "email", "city", "interested_in", "message"].map((c) => `${c}.ilike.%${f.q}%`).join(","));
  if (f.status) q = q.eq("status", f.status);
  if (f.source) q = q.eq("source", f.source);
  if (f.from) q = q.gte("created_at", `${f.from}T00:00:00+06:00`);
  if (f.to) q = q.lte("created_at", `${f.to}T23:59:59.999+06:00`);
  return q;
}

export function filtersToQuery(f: LeadFilters, extra: Record<string, string | number> = {}): string {
  const p = new URLSearchParams();
  Object.entries({ ...f, ...extra }).forEach(([k, v]) => v && p.set(k, String(v)));
  const s = p.toString();
  return s ? `?${s}` : "";
}
