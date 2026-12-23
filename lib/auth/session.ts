// Server-side helpers to read the signed-in user and their role.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasAccess } from "@/lib/portal/access";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  target_band: number | null;
  exam_date: string | null;
  role: "student" | "teacher" | "admin";
  district: string | null;
  upazila: string | null;
  is_approved: boolean;
  status: "active" | "suspended" | "expired";
  access_expires_at: string | null;
  student_code: string | null;
  exam_type: "academic" | "general";
  ui_scale: number;
  plan_id: string | null;
  branch_id: string | null;
};

/** Phone, district and upazila are required before a student can use the dashboard. */
export const profileComplete = (p: Profile | null) => Boolean(p?.phone && p?.district && p?.upazila);

const PROFILE_COLUMNS =
  "id, email, full_name, phone, avatar_url, target_band, exam_date, role, district, upazila, is_approved, status, access_expires_at, student_code, exam_type, ui_scale, plan_id, branch_id";

/** Only allow same-site relative paths in ?next=, so a login link cannot redirect to another website. */
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : fallback;
}

export async function getSessionUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", data.user.id).maybeSingle();
  // Two-step login is on for this account but this session has only passed the password step.
  let codePending = false;
  if (data.user.factors?.some((f) => f.status === "verified")) {
    const { data: jwt } = await supabase.auth.getClaims();
    codePending = jwt?.claims?.aal !== "aal2";
  }
  return { supabase, user: data.user, profile: (profile as Profile | null) ?? null, codePending };
}

/** For pages that need a signed-in user. Redirects to /login and back. */
export async function requireUser(next: string) {
  const session = await getSessionUser();
  if (!session) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (session.codePending) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return session;
}

/** For /admin: only users whose profiles.role is 'admin'. Everyone else is sent away. */
export async function requireAdmin(next = "/admin") {
  const session = await getSessionUser();
  if (!session) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  if (session.profile?.role !== "admin") redirect("/admin/login?error=not-admin");
  if (session.codePending) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  return session;
}

/** For /mock-test (the student portal): signed-in users. Students whose access ended are sent to /access-ended.
 *  Teachers and admins may always open the portal ("Use as student"). */
export async function requirePortal(next = "/mock-test") {
  const session = await requireUser(next);
  const p = session.profile;
  if (p && p.role === "student" && !hasAccess(p.status, p.access_expires_at)) redirect("/access-ended");
  return session;
}

/** For /teacher: teachers and admins only. */
export async function requireTeacher(next = "/teacher") {
  const session = await requireUser(next);
  const role = session.profile?.role;
  if (role !== "teacher" && role !== "admin") redirect("/mock-test");
  return session;
}
