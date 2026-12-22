import { T } from "@/components/mock-portal/portal-text";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { STUDY_TOOLS } from "@/lib/portal/nav";
import { getPortalSettings } from "@/lib/portal/settings-load";

export const metadata = { title: "Study Tools" };

export default async function StudyToolsPage() {
  const { sections } = await getPortalSettings();
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold"><T>Study tools</T></h1>
      <ul className="mt-4 divide-y divide-slate-200 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {STUDY_TOOLS.filter((t) => sections[t.href.split("/")[2]] !== false).map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800">
              <span className="flex-1"><span className="block font-semibold"><T>{t.label}</T></span><span className="text-sm text-slate-500 dark:text-slate-400"><T>{t.sub}</T></span></span>
              <ChevronRight size={18} className="text-slate-400" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
