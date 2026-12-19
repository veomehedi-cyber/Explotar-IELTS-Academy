import Link from "next/link";
import { redirect } from "next/navigation";
import { Hammer } from "lucide-react";
import { SECTION_INFO } from "@/lib/portal/nav";
import { getPortalSettings } from "@/lib/portal/settings-load";

export function generateMetadata({ params }: { params: { section: string[] } }) {
  return { title: SECTION_INFO[params.section[0]]?.title ?? "Portal" };
}

/** Sections that are part of the portal but not built yet. */
export default async function ComingSoon({ params }: { params: { section: string[] } }) {
  const info = SECTION_INFO[params.section[0]];
  // Old links such as /mock-test/<test-slug> land on the portal dashboard.
  if (!info) redirect("/mock-test");
  // Sections the admin closed are not reachable.
  if ((await getPortalSettings()).sections[params.section[0]] === false) redirect("/mock-test");
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"><Hammer size={26} aria-hidden /></span>
      <h1 className="mt-4 text-2xl font-bold">{info.title}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">{info.text}</p>
      <p className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">Coming soon</p>
      <div className="mt-6"><Link href="/mock-test" className="font-semibold text-primary">← Back to dashboard</Link></div>
    </div>
  );
}
