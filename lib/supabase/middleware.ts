// Keeps a signed-in user's session fresh. Called from /middleware.ts on every page request.
//
// It does nothing, and costs nothing, in two common cases:
//   1. Supabase is not configured yet (no env vars), so the site keeps working.
//   2. The visitor has no Supabase session cookie (almost all public traffic).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, hasSupabaseEnv } from "./env";

export async function updateSession(request: NextRequest) {
  const hasSessionCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasSupabaseEnv() || !hasSessionCookie) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const { url, key } = getSupabaseEnv();

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      // `headers` are cache headers that stop a CDN from caching a response that carries a session.
      setAll(cookiesToSet, headers?: Record<string, string>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Validates the token and refreshes it when it has expired. Do not remove this call,
  // and do not put code between createServerClient and it, or users can be logged out at random.
  await supabase.auth.getClaims();

  return response;
}
