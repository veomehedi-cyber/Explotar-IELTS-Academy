import type { Metadata } from "next";
import { PortalShell, type PortalNotification } from "@/components/portal/portal-shell";
import { requirePortal } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Student Portal | Explotar IELTS Academy", template: "%s | Explotar Student Portal" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile } = await requirePortal("/portal");
  const [{ data: notes }, { count }] = await Promise.all([
    supabase.from("notifications").select("id, title, body, link, read_at, created_at").eq("profile_id", user.id)
      .order("created_at", { ascending: false }).limit(12).returns<PortalNotification[]>(),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("profile_id", user.id).is("read_at", null),
  ]);
  const name = profile?.full_name || user.email?.split("@")[0] || "Student";
  return (
    <PortalShell name={name} role={profile?.role ?? "student"} scale={profile?.ui_scale ?? 100} unread={count ?? 0} notifications={notes ?? []}>
      {children}
    </PortalShell>
  );
}
