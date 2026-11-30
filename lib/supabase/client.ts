// Supabase client for the BROWSER: use inside Client Components ("use client").
//
//   import { createClient } from "@/lib/supabase/client";
//   const supabase = createClient();
//   const { error } = await supabase.from("leads").insert({ source: "contact", full_name, phone });
//
// createBrowserClient keeps a single shared instance, so calling this often is cheap.
import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "./env";

export function createClient() {
  const { url, key } = getSupabaseEnv();
  return createBrowserClient(url, key);
}
