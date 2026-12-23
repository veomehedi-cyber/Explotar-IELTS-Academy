import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { FormBuilder } from "@/components/admin/form-builder";
import { btnGhost, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { FORM_SETTINGS_KEY } from "@/lib/content/study-abroad-form";
import { PROFILE_GROUPS, sanitizeProfileForm } from "@/lib/validation/study-abroad";

export const dynamic = "force-dynamic";

export default async function StudyAbroadFormAdmin(props: { searchParams: Promise<{ saved?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/study-abroad-form");
  const { data } = await supabase.from("site_settings").select("value, updated_at").eq("key", FORM_SETTINGS_KEY).maybeSingle();
  const saved = (data?.value as { groups?: unknown } | null)?.groups;
  const groups = (saved ? sanitizeProfileForm(saved).groups : undefined) ?? PROFILE_GROUPS;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Study abroad form</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Choose which sections and questions students see on the Study Abroad page. Hide or delete any question, add new
            questions and change dropdown options. Answers arrive in <Link href="/admin/leads?source=study_abroad" className="font-semibold text-primary underline">Leads</Link>.
            Full name and mobile number are always asked.
          </p>
          <Link href="/admin/site-content#study_abroad_page" className="mt-2 inline-block text-sm font-semibold text-primary underline">
            Edit the page title and form heading →
          </Link>
        </div>
        <Link href="/study-abroad#book" target="_blank" className={btnGhost}><ExternalLink size={15} aria-hidden /> View form</Link>
      </div>
      {searchParams.saved && <Notice>Saved. The Study Abroad page shows the new form now.</Notice>}
      <FormBuilder key={data?.updated_at ?? "default"} initial={groups} />
    </div>
  );
}
