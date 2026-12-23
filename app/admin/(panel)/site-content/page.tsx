import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { SiteContentForm } from "@/components/admin/site-content-form";
import { btnGhost, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { encodeSetting, SETTINGS, SETTINGS_KEYS, type SettingsKey } from "@/lib/content/site-content";

export const dynamic = "force-dynamic";

const PUBLIC: Record<SettingsKey, string> = {
  site_contact: "/contact",
  about_page: "/about",
  philosophy_page: "/philosophy",
  study_abroad_page: "/study-abroad",
};

export default async function SiteContentAdmin(props: { searchParams: Promise<{ saved?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/site-content");
  const { data } = await supabase.from("site_settings").select("key, value").in("key", SETTINGS_KEYS);
  const stored = new Map((data ?? []).map((r) => [r.key as string, (r.value ?? {}) as Record<string, unknown>]));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">About, contact &amp; social</h1>
        <p className="mt-1 text-sm text-slate-600">Edit the About Us, Our Philosophy and Study Abroad page texts, contact options and social media links.</p>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {SETTINGS_KEYS.map((k) => (
            <a key={k} href={`#${k}`} className="rounded-full bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-200">{SETTINGS[k].title}</a>
          ))}
        </nav>
      </div>

      {SETTINGS_KEYS.map((key) => {
        const def = SETTINGS[key];
        const value = { ...def.defaults, ...(stored.get(key) ?? {}) };
        const values = Object.fromEntries(def.fields.map((f) => [f.name, encodeSetting(f, value[f.name])]));
        return (
          <section key={key} id={key} className="scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{def.title}</h2>
                <p className="text-sm text-slate-600">{def.description}</p>
              </div>
              <Link href={PUBLIC[key]} target="_blank" className={btnGhost}><ExternalLink size={15} aria-hidden /> View page</Link>
            </div>
            {searchParams.saved === key && <div className="mb-3"><Notice>Saved. The website shows the new content now.</Notice></div>}
            <SiteContentForm key={`${key}-${searchParams.saved ?? ""}`} settingsKey={key} fields={[...def.fields]} values={values} />
          </section>
        );
      })}
    </div>
  );
}
