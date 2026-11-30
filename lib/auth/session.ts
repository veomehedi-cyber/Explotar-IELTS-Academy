// Server-side helpers to read the signed-in user and their role.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = { id: string; full_name: string | null; phone: string | null; role: "student" | "admin" };

/** Only allow same-site relative paths in ?next=, so a login link cannot redirect to another website. */
export function safeNext(value: string | null | undefined, fallback = "/account"): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : fallback;
}

export async function getSessionUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select("id, full_name, phone, role").eq("id", data.user.id).maybeSingle();
  return { supabase, user: data.user, profile: (profile as Profile | null) ?? null };
}

/** For pages that need a signed-in user. Redirects to /login and back. */
export async function requireUser(next: string) {
  const session = await getSessionUser();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  return session;
}

/** For /admin: only users whose profiles.role is 'admin'. Everyone else is sent away. */
export async function requireAdmin(next = "/admin") {
  const session = await requireUser(next);
  if (session.profile?.role !== "admin") redirect("/account?notice=not-admin");
  return session;
}
