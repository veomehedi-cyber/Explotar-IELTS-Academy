// Server-side helpers to read the signed-in user and their role.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  target_band: number | null;
  exam_date: string | null;
  role: "student" | "admin";
  district: string | null;
  upazila: string | null;
  is_approved: boolean;
};

/** Phone, district and upazila are required before a student can use the dashboard. */
export const profileComplete = (p: Profile | null) => Boolean(p?.phone && p?.district && p?.upazila);

const PROFILE_COLUMNS = "id, email, full_name, phone, avatar_url, target_band, exam_date, role, district, upazila, is_approved";

/** Only allow same-site relative paths in ?next=, so a login link cannot redirect to another website. */
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : fallback;
}

export async function getSessionUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", data.user.id).maybeSingle();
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
  const session = await getSessionUser();
  if (!session) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  if (session.profile?.role !== "admin") redirect("/admin/login?error=not-admin");
  return session;
}
