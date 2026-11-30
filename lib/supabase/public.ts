// Supabase client for PUBLIC, cacheable reads (ISR) and for anonymous inserts.
//
// Unlike ./server.ts this client does NOT read cookies. Reading cookies would turn every
// page into a dynamic page and switch ISR off. It always acts as the anonymous visitor
// (the `anon` role), so Row Level Security decides what it can see: published content only.
//
//   const db = createPublicClient();
//   const { data } = await db.from("courses").select("*").eq("status", "published");
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv, hasSupabaseEnv } from "./env";

export { hasSupabaseEnv };

export function createPublicClient() {
  const { url, key } = getSupabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
