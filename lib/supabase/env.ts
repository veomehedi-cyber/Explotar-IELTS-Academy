// Reads the Supabase settings from the environment.
//
// Each variable is referenced by its full name on purpose: Next.js only inlines
// NEXT_PUBLIC_* values into the browser bundle when they are written out like this.
//
// The key is read from NEXT_PUBLIC_SUPABASE_ANON_KEY. NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
// (the name Supabase's own docs use today) is also accepted, so either works.

export type SupabaseEnv = { url: string; key: string };

function read(): { url?: string; key?: string } {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    key: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

/** True when both values are set. Lets optional code paths skip Supabase instead of crashing. */
export function hasSupabaseEnv(): boolean {
  const { url, key } = read();
  return Boolean(url && key);
}

/** Returns the URL and key, or throws a clear error naming what is missing. */
export function getSupabaseEnv(): SupabaseEnv {
  const { url, key } = read();
  if (!url || !key) {
    throw new Error(
      "Missing Supabase settings. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY " +
        "in .env.local (and in your Vercel project's Environment Variables)."
    );
  }
  return { url, key };
}

/**
 * Show "Continue with Google" only after the Google provider is enabled in Supabase
 * (Authentication > Sign In / Providers > Google). Set NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN=true
 * in Vercel, then redeploy. Until then the button is hidden instead of leading to an error page.
 */
export const googleLoginEnabled = process.env.NEXT_PUBLIC_ENABLE_GOOGLE_LOGIN === "true";
