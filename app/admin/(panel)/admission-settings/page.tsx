import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdmissionSettingsForm } from "@/components/admin/admission-settings-form";
import { btnGhost, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getAdmissionSettings, usableMethods } from "@/lib/content/admission";

export const dynamic = "force-dynamic";

export default async function AdmissionSettingsPage(props: { searchParams: Promise<{ saved?: string }> }) {
  const searchParams = await props.searchParams;
  await requireAdmin("/admin/admission-settings");
  const settings = await getAdmissionSettings();
  const ready = usableMethods(settings).length > 0;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Payment settings</h1>
          <p className="mt-1 text-sm text-slate-600">bKash, Nagad and Rocket numbers shown in the online admission form.</p>
        </div>
        <Link href="/admission" target="_blank" className={btnGhost}><ExternalLink size={15} aria-hidden /> View admission page</Link>
      </div>
      {searchParams.saved && <Notice>Saved. The admission page shows the new details now.</Notice>}
      {!ready && <Notice tone="error">No payment number is set yet, so students cannot submit the admission form. Add at least one number below.</Notice>}
      <p className="text-sm text-slate-600">
        Choose which courses appear in the form from <Link href="/admin/courses" className="font-semibold text-primary">Courses</Link> (tick &ldquo;Show on the online admission page&rdquo; and set the amount),
        and batch dates and the last day to apply from <Link href="/admin/batches" className="font-semibold text-primary">Batches</Link>.
      </p>
      <AdmissionSettingsForm value={settings} />
    </div>
  );
}
