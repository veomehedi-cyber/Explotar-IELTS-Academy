import type { SupabaseClient } from "@supabase/supabase-js";

/** Question numbers and types per set. Students cannot read questions directly, so this goes through a safe function. */
export async function withTypes(db: SupabaseClient, setIds: string[]): Promise<Map<string, { number: number; type: string }[]>> {
  const out = new Map<string, { number: number; type: string }[]>();
  if (!setIds.length) return out;
  const { data } = await db.rpc("portal_set_types", { p_sets: Array.from(new Set(setIds)) });
  for (const r of (data ?? []) as { set_id: string; number: number; type: string }[]) out.set(r.set_id, [...(out.get(r.set_id) ?? []), { number: r.number, type: r.type }]);
  return out;
}
