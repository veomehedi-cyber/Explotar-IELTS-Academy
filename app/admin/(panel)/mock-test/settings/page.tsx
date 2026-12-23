import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { PortalSettingsForm } from "@/components/admin/portal-settings-form";
import { Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { PORTAL_DEFAULTS, PORTAL_SETTINGS_KEY, tableToText, type PortalSettings } from "@/lib/portal/settings";

export const dynamic = "force-dynamic";

export default async function PortalSettingsPage(props: { searchParams: Promise<{ saved?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/mock-test/settings");
  const { data } = await supabase.from("site_settings").select("value, updated_at").eq("key", PORTAL_SETTINGS_KEY).maybeSingle();
  const v = { ...PORTAL_DEFAULTS, ...((data?.value ?? {}) as Partial<PortalSettings>) };
  return (
    <>
      <MockAdminTabs />
      <h1 className="text-2xl font-bold">Portal settings</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">Choose what students see in the Mock Test portal. Closed sections disappear from the menu and their pages.</p>
      {searchParams.saved && <div className="mt-4"><Notice>Saved. The portal shows the new settings now.</Notice></div>}
      <PortalSettingsForm key={data?.updated_at ?? "default"} initial={{
        welcome: v.welcome, notice: v.notice, sections: { ...PORTAL_DEFAULTS.sections, ...v.sections },
        listening: tableToText(v.listening), readingAcademic: tableToText(v.readingAcademic), readingGeneral: tableToText(v.readingGeneral),
      }} />
    </>
  );
}
