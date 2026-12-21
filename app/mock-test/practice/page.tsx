import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, ChevronRight, Headphones, Mic, PenLine, Plus } from "lucide-react";
import { AdminButton, AdminRow, AddIcon, PdfIcon } from "@/components/mock-portal/admin-tools";
import { ADMIN_IMPORT_PDF, adminNewSet, isEditMode } from "@/lib/portal/edit-mode";
import { requirePortal } from "@/lib/auth/session";
import { getPortalSettings } from "@/lib/portal/settings-load";

export const metadata = { title: "Practice" };

const SKILLS = [
  { key: "listening", label: "Listening", Icon: Headphones, tone: "from-sky-500 to-blue-600", parts: [["1", "Section 1", "Conversation"], ["2", "Section 2", "Monologue"], ["3", "Section 3", "Discussion"], ["4", "Section 4", "Lecture"]] },
  { key: "reading", label: "Reading", Icon: BookOpen, tone: "from-emerald-500 to-green-600", parts: [["1", "Passage 1", "Academic text"], ["2", "Passage 2", "Academic text"], ["3", "Passage 3", "Academic text"]] },
  { key: "writing", label: "Writing", Icon: PenLine, tone: "from-orange-400 to-orange-600", parts: [["1", "Task 1", "Chart · diagram · letter"], ["2", "Task 2", "Essay"]] },
  { key: "speaking", label: "Speaking", Icon: Mic, tone: "from-pink-500 to-rose-600", parts: [["1", "Part 1", "Questions & answers"], ["2", "Part 2", "Cue cards"], ["3", "Part 3", "Discussion"]] },
] as const;

export default async function PracticeHub({ searchParams }: { searchParams: { error?: string } }) {
  const { supabase, user, profile } = await requirePortal("/mock-test/practice");
  const edit = isEditMode(profile?.role);
  if ((await getPortalSettings()).sections.practice === false) redirect("/mock-test");
  const [{ data: sets }, { data: done }] = await Promise.all([
    edit ? supabase.from("practice_sets").select("id, skill, part").neq("status", "archived") : supabase.from("practice_sets").select("id, skill, part").eq("status", "published"),
    supabase.from("portal_attempts").select("set_id").eq("profile_id", user.id).eq("kind", "practice").eq("status", "submitted"),
  ]);
  const doneIds = new Set((done ?? []).map((d) => d.set_id));
  const count = (skill: string, part?: string) => (sets ?? []).filter((s) => s.skill === skill && (!part || String(s.part) === part)).length;
  const doneCount = (skill: string, part?: string) => (sets ?? []).filter((s) => s.skill === skill && (!part || String(s.part) === part) && doneIds.has(s.id)).length;

  return (
    <div className="space-y-5">
      <div><h1 className="text-3xl font-bold">Practice</h1><p className="text-slate-500">Choose a skill and part</p></div>
      {edit && (
        <AdminRow note="Or use the + next to any part below.">
          <AdminButton href="/admin/practice_sets/new"><AddIcon /> Add new practice set</AdminButton>
          <AdminButton href={ADMIN_IMPORT_PDF} tone="white"><PdfIcon /> Upload Reading PDF</AdminButton>
          <AdminButton href="/admin/practice_sets" tone="white">All sets</AdminButton>
        </AdminRow>
      )}
      {searchParams.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-800">{searchParams.error}</p>}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {SKILLS.map(({ key, label, Icon, tone, parts }) => (
          <section key={key} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className={`flex items-center gap-3 bg-gradient-to-br ${tone} p-5 text-white`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20"><Icon size={22} aria-hidden /></span>
              <div><h2 className="text-xl font-bold">{label}</h2><p className="text-sm text-white/85">{count(key)} sets · {doneCount(key)} done</p></div>
            </div>
            <ul className="space-y-2 p-3">
              {parts.map(([p, name, sub]) => {
                const n = count(key, p), d = doneCount(key, p);
                return (
                  <li key={p} className={edit ? "flex items-stretch gap-1.5" : undefined}>
                    <Link href={`/mock-test/practice/${key}?part=${p}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:border-indigo-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{p}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{name}</span>
                        <span className="block text-xs text-slate-500">{sub}</span>
                        <span className="mt-1 block h-1 rounded-full bg-slate-100 dark:bg-slate-800"><span className="block h-1 rounded-full bg-indigo-600" style={{ width: `${n ? (d / n) * 100 : 0}%` }} /></span>
                      </span>
                      <span className="text-sm text-slate-500">{n}</span>
                      <ChevronRight size={16} className="text-slate-400" aria-hidden />
                    </Link>
                    {edit && (
                      <Link href={adminNewSet(key, p)} aria-label={`Add new ${label} ${name}`} title={`Add new ${name}`}
                        className="flex w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 text-indigo-700 transition hover:border-indigo-500 hover:bg-indigo-50 dark:border-indigo-700 dark:text-indigo-300 dark:hover:bg-indigo-950">
                        <Plus size={18} aria-hidden />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
