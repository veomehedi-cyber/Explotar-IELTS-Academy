import type { Metadata } from "next";
import { PortalShell, type PortalNotification } from "@/components/mock-portal/portal-shell";
import { requirePortal } from "@/lib/auth/session";
import { getPortalSettings, getPortalTexts } from "@/lib/portal/settings-load";
import { isEditMode } from "@/lib/portal/edit-mode";

export const metadata: Metadata = {
  title: { default: "IELTS Mock Test Portal | Explotar IELTS Academy", template: "%s | Explotar Mock Test" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const { supabase, user, profile } = await requirePortal("/mock-test");
  const [{ data: notes }, { count }, settings, texts] = await Promise.all([
    supabase.from("notifications").select("id, title, body, link, read_at, created_at").eq("profile_id", user.id)
      .order("created_at", { ascending: false }).limit(12).returns<PortalNotification[]>(),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("profile_id", user.id).is("read_at", null),
    getPortalSettings(),
    getPortalTexts(),
  ]);
  const name = profile?.full_name || user.email?.split("@")[0] || "Student";
  return (
    <PortalShell name={name} role={profile?.role ?? "student"} scale={profile?.ui_scale ?? 100} unread={count ?? 0} notifications={notes ?? []} enabled={settings.sections} notice={settings.notice || undefined} texts={texts} editMode={await isEditMode(profile?.role)}>
      {children}
    </PortalShell>
  );
}
