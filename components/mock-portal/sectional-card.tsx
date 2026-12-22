import { BookOpen, ChevronDown, Clock, Headphones, Layers, Lock, Mic, PenLine, Trophy } from "lucide-react";
import { StartButton } from "./start-button";
import { T, RowPen } from "./portal-text";
import { DraftBadge, DraftButton, EditPill, PublishButton } from "./admin-tools";
import { fmtBand, PART_LABEL, type Skill } from "@/lib/portal/paper";
import { QUESTION_TYPES, type QuestionType } from "@/lib/portal/questions";

const typeLabel = (t: string) => (QUESTION_TYPES[t as QuestionType]?.label ?? t).split(" (")[0];

export type SectionalGroup = { from: number; to: number; type: string };
export type SectionalPart = { setId: string; part: number; title: string; groups?: SectionalGroup[] };
export type SectionalBest = { band: number | null; correct: number | null; total: number | null; tries: number } | null;

const THEME: Record<Skill, { grad: string; soft: string; text: string; bar: string; Icon: typeof BookOpen }> = {
  listening: { grad: "from-sky-500 via-blue-600 to-indigo-700", soft: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300", text: "text-sky-700", bar: "bg-sky-500", Icon: Headphones },
  reading: { grad: "from-emerald-500 via-teal-600 to-cyan-700", soft: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", text: "text-emerald-700", bar: "bg-emerald-500", Icon: BookOpen },
  writing: { grad: "from-amber-400 via-orange-500 to-rose-500", soft: "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300", text: "text-orange-700", bar: "bg-orange-500", Icon: PenLine },
  speaking: { grad: "from-pink-500 via-rose-500 to-fuchsia-600", soft: "bg-pink-50 text-pink-700 dark:bg-pink-950 dark:text-pink-300", text: "text-pink-700", bar: "bg-pink-500", Icon: Mic },
};
const LEVEL_DOT = { easy: "bg-emerald-400", medium: "bg-amber-400", hard: "bg-rose-400" } as Record<string, string>;

/** A sectional test card: take the whole timed section, or practise one part untimed. */
export function SectionalCard({ index, id, title, skill, level, minutes, parts, best, locked, inProgress, attemptsLeft, admin }: {
  index: number; id: string; title: string; skill: Skill; level: string; minutes: number; parts: SectionalPart[];
  best: SectionalBest; locked: boolean; inProgress: boolean; attemptsLeft: number | null;
  /** Admin edit mode: the test's status and whether it can be published from here. */
  admin?: { status: string; back: string; canPublish: boolean };
}) {
  const status = admin?.status;
  const t = THEME[skill];
  const marked = skill === "listening" || skill === "reading";
  const pct = best?.band != null ? Math.min(100, (Number(best.band) / 9) * 100) : 0;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-slate-900 dark:ring-slate-800">
      {/* Header */}
      <div className={`relative overflow-hidden bg-gradient-to-br ${t.grad} px-5 pb-5 pt-4 text-white`}>
        <span className="pointer-events-none absolute -right-2 -top-6 select-none text-[6.5rem] font-black leading-none text-white/15" aria-hidden>{String(index).padStart(2, "0")}</span>
        <span className="pointer-events-none absolute -bottom-10 -left-8 h-28 w-28 rounded-full bg-white/10 blur-xl" aria-hidden />
        <div className="relative flex items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 backdrop-blur"><t.Icon size={13} aria-hidden /> <T>{skill[0].toUpperCase() + skill.slice(1)}</T></span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-1 capitalize"><span className={`h-1.5 w-1.5 rounded-full ${LEVEL_DOT[level] ?? "bg-white"}`} aria-hidden /><T>{level}</T></span>
          {inProgress && <span className="rounded-full bg-amber-300 px-2.5 py-1 text-amber-950"><T>In progress</T></span>}
          <DraftBadge status={status} />
        </div>
        {admin?.canPublish && (
          <div className="absolute right-3 top-3 z-10 flex gap-1.5">
            {admin.status === "published" ? <DraftButton kind="mock" id={id} back={admin.back} /> : <PublishButton kind="mock" id={id} back={admin.back} />}
          </div>
        )}
        <h2 className="relative mt-3 pr-14 text-xl font-bold leading-snug">{title}<RowPen table="portal_mock_tests" id={id} title="Edit title" fields={[{ field: "title", label: "Test title", value: title }]} /></h2>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        {(() => {
          const types = Array.from(new Set(parts.flatMap((p) => (p.groups ?? []).map((g) => g.type))));
          return types.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {types.slice(0, 4).map((ty) => <span key={ty} className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"><T>{typeLabel(ty)}</T></span>)}
              {types.length > 4 && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800">+{types.length - 4} <T>more</T></span>}
            </div>
          );
        })()}
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 ${t.soft}`}><Layers size={13} aria-hidden /> {parts.length} <T>{`${PART_LABEL[skill].toLowerCase()}${parts.length === 1 ? "" : "s"}`}</T></span>
          <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 ${t.soft}`}><Clock size={13} aria-hidden /> {minutes} <T>min</T></span>
          {attemptsLeft != null && <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{attemptsLeft} {attemptsLeft === 1 ? <T>{"attempt left"}</T> : <T>{"attempts left"}</T>}</span>}
        </div>

        {/* Best result */}
        <div>
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300"><Trophy size={14} className="text-amber-500" aria-hidden /> <T>Your best</T></span>
            <span className="font-bold">
              {best?.tries ? (marked ? <><T>Band</T> {fmtBand(best.band)}{best.total ? ` · ${best.correct}/${best.total}` : null}</> : <>{best.tries} <T>done</T></>) : <span className="font-medium text-slate-400"><T>Not taken yet</T></span>}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className={`h-full rounded-full ${t.bar} transition-all`} style={{ width: `${best?.tries ? (marked ? pct : 100) : 0}%` }} />
          </div>
        </div>

        <div className="mt-auto space-y-2">
          {locked ? (
            <p className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300"><Lock size={15} /> <T>Premium — ask the academy</T></p>
          ) : (
            <>
              {admin && <EditPill href={`/mock-test/edit/mock/${id}`} label="Edit text & answers" className="min-h-10 w-full justify-center !rounded-xl !bg-indigo-600 !text-sm" />}
              <StartButton kind="mock" id={id} label={inProgress ? "Resume test" : "Take test"} tone="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900" />
              {parts.length > 0 && (
                <details className="group/p rounded-xl ring-1 ring-slate-200 dark:ring-slate-700">
                  <summary className={`no-marker flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-xl text-sm font-semibold ${t.text} hover:bg-slate-50 dark:hover:bg-slate-800 [&::-webkit-details-marker]:hidden`}>
                    <T>Practice section</T> <ChevronDown size={16} className="transition group-open/p:rotate-180" aria-hidden />
                  </summary>
                  <ul className="space-y-1.5 p-2 pt-0">
                    {parts.map((p) => (
                      <li key={p.setId} className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 dark:bg-slate-800">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${t.soft}`}>{p.part}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold" title={p.title}><T>{PART_LABEL[skill]}</T> {p.part}{p.title && !/^(part|section|passage|task)\s*\d+$/i.test(p.title.trim()) ? ` · ${p.title}` : null}<RowPen table="practice_sets" id={p.setId} title="Edit title" fields={[{ field: "title", label: "Title", value: p.title }]} /></span>
                          {(p.groups ?? []).map((g) => (
                            <span key={g.from} className="block truncate text-xs text-slate-500"><T>Questions</T> {g.from}{g.to !== g.from ? `–${g.to}` : null} · <T>{typeLabel(g.type)}</T></span>
                          ))}
                        </span>
                        <span className="w-24 shrink-0"><StartButton kind="practice" id={p.setId} label="Start" tone="bg-slate-700 hover:bg-slate-600 !min-h-9 !text-xs" /></span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
