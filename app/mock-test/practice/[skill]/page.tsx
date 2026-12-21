import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { StartButton } from "@/components/mock-portal/start-button";
import { requirePortal } from "@/lib/auth/session";
import { PART_LABEL, SKILL_LABEL, SKILLS, type Skill } from "@/lib/portal/paper";
import { QUESTION_TYPES, type QuestionType } from "@/lib/portal/questions";
import { AddTile, AdminButton, AdminRow, DraftBadge, EditPill, PdfIcon } from "@/components/mock-portal/admin-tools";
import { ADMIN_IMPORT_PDF, adminEditSet, adminNewSet, isEditMode } from "@/lib/portal/edit-mode";

const PART_SUB: Record<Skill, string[]> = {
  listening: ["Conversation", "Monologue", "Discussion", "Lecture"],
  reading: ["Academic text", "Academic text", "Academic text"],
  writing: ["Chart, diagram or letter", "Essay"],
  speaking: ["Questions & answers", "Cue card", "Discussion"],
};

export const metadata = { title: "Practice sets" };
const PAGE = 18;
const chip = (on: boolean) => `inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold capitalize ${on ? "bg-indigo-950 text-white" : "bg-white text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`;

type SetRow = { id: string; title: string; status: string; part: number; level: string; source: string | null; is_premium: boolean; set_questions: { type: QuestionType }[] };

export default async function SkillSets({ params, searchParams }: { params: { skill: string }; searchParams: { part?: string; level?: string; source?: string; status?: string; q?: string; page?: string } }) {
  if (!(SKILLS as string[]).includes(params.skill)) notFound();
  const skill = params.skill as Skill;
  const { supabase, user, profile } = await requirePortal(`/mock-test/practice/${skill}`);
  const edit = isEditMode(profile?.role);
  const maxPart = skill === "listening" ? 4 : skill === "writing" ? 2 : 3;
  const part = Math.min(maxPart, Math.max(1, Number(searchParams.part) || 1));
  let query = supabase.from("practice_sets").select("id, title, status, part, level, source, is_premium, set_questions(type)")
    .in("status", edit ? ["published", "draft"] : ["published"]).eq("skill", skill).eq("part", part).order("sort_order").order("created_at");
  if (searchParams.level) query = query.eq("level", searchParams.level);
  if (searchParams.source) query = query.eq("source", searchParams.source);
  if (searchParams.q) query = query.ilike("title", `%${searchParams.q.replace(/[%,()]/g, " ")}%`);
  const [{ data }, { data: done }, { data: sources }] = await Promise.all([
    query.returns<SetRow[]>(),
    supabase.from("portal_attempts").select("set_id").eq("profile_id", user.id).eq("kind", "practice").eq("status", "submitted"),
    supabase.from("portal_tags").select("name").eq("kind", "source").order("sort_order"),
  ]);
  const doneIds = new Set((done ?? []).map((d) => d.set_id));
  let list = data ?? [];
  if (searchParams.status === "done") list = list.filter((s) => doneIds.has(s.id));
  if (searchParams.status === "new") list = list.filter((s) => !doneIds.has(s.id));
  const page = Math.max(1, Number(searchParams.page) || 1);
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const shown = list.slice((page - 1) * PAGE, page * PAGE);
  const q = (patch: Record<string, string | undefined>) => `?${new URLSearchParams(Object.entries({ part: String(part), level: searchParams.level, source: searchParams.source, status: searchParams.status, q: searchParams.q, ...patch }).filter(([, v]) => v) as [string, string][])}`;

  return (
    <div className="space-y-5">
      <Link href="/mock-test/practice" className="text-sm font-semibold text-primary">← Practice</Link>
      <h1 className="text-3xl font-bold">{SKILL_LABEL[skill]} practice</h1>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: maxPart }, (_, i) => i + 1).map((p) => <Link key={p} href={q({ part: String(p), page: undefined })} className={chip(p === part)}>{PART_LABEL[skill]} {p}</Link>)}
      </div>
      {edit && (
        <AdminRow>
          <AdminButton href={adminNewSet(skill, part)}>+ Add new {PART_LABEL[skill]} {part}</AdminButton>
          {skill === "reading" && <AdminButton href={ADMIN_IMPORT_PDF} tone="white"><PdfIcon /> Upload PDF</AdminButton>}
          <AdminButton href={`/admin/practice_sets?q=`} tone="white">Manage all sets</AdminButton>
        </AdminRow>
      )}
      <form className="flex flex-wrap gap-2">
        <input type="hidden" name="part" value={part} />
        <input name="q" defaultValue={searchParams.q} placeholder="Search sets" className="min-h-10 rounded-full border border-slate-300 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900" />
        <select name="status" defaultValue={searchParams.status ?? ""} className="min-h-10 rounded-full border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All</option><option value="new">Not practised</option><option value="done">Practised</option>
        </select>
        <select name="level" defaultValue={searchParams.level ?? ""} className="min-h-10 rounded-full border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">Any level</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
        </select>
        <select name="source" defaultValue={searchParams.source ?? ""} className="min-h-10 rounded-full border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          <option value="">All sources</option>{(sources ?? []).map((s) => <option key={s.name}>{s.name}</option>)}
        </select>
        <button className="min-h-10 rounded-full bg-indigo-950 px-5 text-sm font-semibold text-white">Filter</button>
      </form>
      {shown.length === 0 && !edit ? (
        <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900">No sets here yet.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {edit && page === 1 && (
            <AddTile href={adminNewSet(skill, part)} label={`Add new ${PART_LABEL[skill]} ${part}`}
              sub={`${SKILL_LABEL[skill]} · ${PART_SUB[skill][part - 1] ?? ""} — give it any name, add questions${skill === "reading" ? " or upload a PDF" : ""}`} />
          )}
          {shown.map((s, i) => {
            const types = Array.from(new Set(s.set_questions.map((x) => x.type))).slice(0, 3);
            return (
              <article key={s.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold dark:bg-slate-800">{String((page - 1) * PAGE + i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="flex flex-wrap items-center gap-1.5 font-semibold">{s.title}{doneIds.has(s.id) && <CheckCircle2 size={16} className="text-emerald-600" aria-label="Practised" />}{edit && <DraftBadge status={s.status} />}</h2>
                  <p className="mt-1 flex flex-wrap gap-1 text-xs">
                    {types.map((t) => <span key={t} className="rounded bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700">{QUESTION_TYPES[t]?.label.split(" (")[0] ?? t}</span>)}
                    <span className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold capitalize text-amber-700">{s.level}</span>
                    {s.source && <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">{s.source}</span>}
                    {s.is_premium && <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-800">★ Premium</span>}
                  </p>
                </div>
                {edit && <EditPill href={adminEditSet(s.id)} />}
                <div className="w-28 shrink-0"><StartButton kind="practice" id={s.id} label={doneIds.has(s.id) ? "Again" : "Start"} /></div>
              </article>
            );
          })}
        </div>
      )}
      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => <Link key={p} href={q({ page: String(p) })} className={`flex h-10 min-w-10 items-center justify-center rounded-lg font-semibold ${p === page ? "bg-indigo-950 text-white" : "bg-white dark:bg-slate-800"}`}>{p}</Link>)}
        </nav>
      )}
    </div>
  );
}
