// Runs from /middleware.ts on every page request. It:
//   1. keeps a signed-in user's session fresh (refreshes the access token cookie),
//   2. protects /dashboard/*: visitors without a valid session go to /login?next=...,
//   3. sends signed-in users away from /login, /register and /forgot-password.
//
// For public pages it does nothing, and costs nothing, when the visitor has no
// Supabase session cookie (almost all public traffic).
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv, hasSupabaseEnv } from "./env";

const PROTECTED_PREFIXES = ["/dashboard", "/mock-test", "/teacher"];
const GUEST_ONLY_PATHS = ["/login", "/register", "/forgot-password"];

// Pages that read the session on the server. Every other page is static and checks sign-in in
// the browser, so the middleware skips the Supabase round trip there (it made every click slow
// for signed-in visitors).
const SESSION_PREFIXES = [...PROTECTED_PREFIXES, "/admin", "/auth", "/account", "/admission/apply", "/reset-password", "/access-ended"];

const isProtected = (path: string) => PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
const needsSession = (path: string) => SESSION_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
const isGuestOnly = (path: string) => GUEST_ONLY_PATHS.includes(path);

function redirectTo(request: NextRequest, pathname: string, params: Record<string, string> = {}, from?: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = NextResponse.redirect(url);
  // Carry over any refreshed/cleared session cookies so they are not lost on the redirect.
  from?.cookies.getAll().forEach((c) => res.cookies.set(c));
  return res;
}

function loginRedirect(request: NextRequest, from?: NextResponse) {
  const next = request.nextUrl.pathname + request.nextUrl.search;
  return redirectTo(request, "/login", { next }, from);
}

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const hasSessionCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));

  if (!hasSupabaseEnv()) {
    // Without Supabase nobody can sign in, so the dashboard is unreachable.
    return isProtected(path) ? loginRedirect(request) : NextResponse.next({ request });
  }
  if (!hasSessionCookie) {
    return isProtected(path) ? loginRedirect(request) : NextResponse.next({ request });
  }
  if (!needsSession(path) && !isGuestOnly(path)) return NextResponse.next({ request });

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
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && isProtected(path)) return loginRedirect(request, response);
  if (signedIn && isGuestOnly(path)) {
    const next = request.nextUrl.searchParams.get("next");
    const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : "/dashboard";
    const target = new URL(safe, request.url);
    return redirectTo(request, target.pathname, Object.fromEntries(target.searchParams), response);
  }

  return response;
}
