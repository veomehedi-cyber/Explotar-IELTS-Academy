// Supabase client for the SERVER: Server Components, Server Actions and Route Handlers.
//
//   import { createClient } from "@/lib/supabase/server";
//   const supabase = await createClient();
//   const { data: courses } = await supabase.from("courses").select("*").order("sort_order");
//
// Create a new client for every request: it reads that request's cookies.
// Never store it in a module-level variable.
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./env";

export async function createClient() {
  const { url, key } = getSupabaseEnv();
  // `await` works in Next 14 (sync) and Next 15+ (async), so this survives an upgrade.
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, which cannot set cookies.
          // Safe to ignore: the middleware refreshes the session on every request.
        }
      },
    },
  });
}
