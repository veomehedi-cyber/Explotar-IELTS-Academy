// Which sign-in providers are switched on in Supabase. Read from Supabase itself (cached for
// 5 minutes), so the "Continue with Google" button appears on its own once Google is enabled.
import { getSupabaseEnv, hasSupabaseEnv } from "@/lib/supabase/env";

export async function isGoogleLoginEnabled(): Promise<boolean> {
  if (process.env.NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN === "true") return true;
  if (!hasSupabaseEnv()) return false;
  try {
    const { url, key } = getSupabaseEnv();
    const res = await fetch(`${url}/auth/v1/settings`, { headers: { apikey: key }, next: { revalidate: 300 } });
    if (!res.ok) return false;
    const data = (await res.json()) as { external?: Record<string, boolean> };
    return Boolean(data.external?.google);
  } catch {
    return false;
  }
}
