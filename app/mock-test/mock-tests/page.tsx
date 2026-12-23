import Link from "next/link";
import { BookOpen, Headphones, Lock, Mic, PenLine } from "lucide-react";
import { StartButton } from "@/components/mock-portal/start-button";
import { SectionalCard, type SectionalBest, type SectionalGroup, type SectionalPart } from "@/components/mock-portal/sectional-card";
import { QUESTION_TYPES, type QuestionType } from "@/lib/portal/questions";
import type { Skill } from "@/lib/portal/paper";
import { requirePortal } from "@/lib/auth/session";
import { getPortalSettings } from "@/lib/portal/settings-load";
import { redirect } from "next/navigation";
import { DraftBadge, EditPill } from "@/components/mock-portal/admin-tools";
import { T, RowPen, TextsPen, TInput, TOption } from "@/components/mock-portal/portal-text";
import { withTypes } from "@/lib/portal/set-types";
import { PdfImporter } from "@/components/admin/pdf-importer";
import { isEditMode } from "@/lib/portal/edit-mode";
import { checkMockTest } from "@/lib/portal/publish-check";

export const maxDuration = 60;
export const metadata = { title: "Mock Tests" };

type Mock = { id: string; title: string; status: string; manual_marking: boolean; mode: string; skill: string | null; category: string | null; level: string; is_premium: boolean; max_attempts: number | null;
  opens_at: string | null; closes_at: string | null; listening_minutes: number; reading_minutes: number; writing_minutes: number; speaking_minutes: number; portal_mock_items: { count: number }[] };

const SECTION_TABS = [
  { key: "listening", label: "Listening", Icon: Headphones, tone: "from-sky-500 to-blue-600", ring: "border-sky-500" },
  { key: "reading", label: "Reading", Icon: BookOpen, tone: "from-emerald-500 to-green-600", ring: "border-emerald-500" },
  { key: "writing", label: "Writing", Icon: PenLine, tone: "from-orange-400 to-orange-600", ring: "border-orange-500" },
  { key: "speaking", label: "Speaking", Icon: Mic, tone: "from-pink-500 to-rose-600", ring: "border-pink-500" },
] as const;
const LEVELS = [["easy", "bg-emerald-500"], ["medium", "bg-amber-500"], ["hard", "bg-rose-500"]] as const;
const ICONS = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic } as const;
const LEVEL_BARS = { easy: ["bg-emerald-500", "bg-slate-200", "bg-slate-200"], medium: ["bg-amber-500", "bg-amber-500", "bg-slate-200"], hard: ["bg-rose-500", "bg-rose-500", "bg-rose-500"] } as const;
const chip = (on: boolean) => `inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold ${on ? "bg-indigo-950 text-white" : "bg-white text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`;

export default async function MockTests(
  props: { searchParams: Promise<{ mode?: string; skill?: string; level?: string; error?: string; blocked?: string; q?: string; type?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase, user, profile } = await requirePortal("/mock-test/mock-tests");
  const edit = await isEditMode(profile?.role);
  if ((await getPortalSettings()).sections["mock-tests"] === false && !edit) redirect("/mock-test");
  const mode = searchParams.mode === "sectional" ? "sectional" : "full";
  const skill = (["listening", "reading", "writing", "speaking"] as const).find((s) => s === searchParams.skill) ?? "listening";
  const [{ data }, { data: attempts }, { data: plan }] = await Promise.all([
    supabase.from("portal_mock_tests").select("id, title, status, manual_marking, mode, skill, category, level, is_premium, max_attempts, opens_at, closes_at, listening_minutes, reading_minutes, writing_minutes, speaking_minutes, portal_mock_items(count)")
      .in("status", edit ? ["published", "draft"] : ["published"]).order("sort_order").order("created_at", { ascending: false }).returns<Mock[]>(),
    supabase.from("portal_attempts").select("id, mock_id, status, listening_band, reading_band, listening_correct, listening_total, reading_correct, reading_total").eq("profile_id", user.id).eq("kind", "mock"),
    profile?.plan_id ? supabase.from("plans").select("plan_type").eq("id", profile.plan_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const paid = profile?.role !== "student" || plan?.plan_type === "paid";
  const search = (searchParams.q ?? "").trim().toLowerCase().slice(0, 80);
  let list = (data ?? []).filter((m) => m.mode === mode && (mode === "full" || m.skill === skill) && (!searchParams.level || m.level === searchParams.level)
    && (!search || m.title.toLowerCase().includes(search)));

  // Sectional cards show each test's parts (for "Practice a part") and the student's best result.
  const partsByMock = new Map<string, SectionalPart[]>();
  if (mode === "sectional" && list.length) {
    const { data: items } = await supabase.from("portal_mock_items").select("mock_id, position, practice_sets(id, part, title)")
      .in("mock_id", list.map((m) => m.id)).order("position")
      .returns<{ mock_id: string; position: number; practice_sets: { id: string; part: number; title: string } | null }[]>();
    const types = await withTypes(supabase, (items ?? []).flatMap((i) => (i.practice_sets ? [i.practice_sets.id] : [])));
    for (const it of items ?? []) {
      if (!it.practice_sets) continue;
      // Consecutive questions of the same type form a group: "Questions 1–7 · True / False / Not Given".
      const groups: SectionalGroup[] = [];
      for (const q of types.get(it.practice_sets.id) ?? []) {
        const g = groups[groups.length - 1];
        if (g && g.type === q.type && q.number === g.to + 1) g.to = q.number; else groups.push({ from: q.number, to: q.number, type: q.type });
      }
      partsByMock.set(it.mock_id, [...(partsByMock.get(it.mock_id) ?? []), { setId: it.practice_sets.id, part: it.practice_sets.part, title: it.practice_sets.title, groups }]);
    }
    if (searchParams.type) list = list.filter((m) => (partsByMock.get(m.id) ?? []).some((p) => (p.groups ?? []).some((g) => g.type === searchParams.type)));
  }
  const typesHere = Array.from(new Set(Array.from(partsByMock.values()).flat().flatMap((p) => (p.groups ?? []).map((g) => g.type))));
  const bestFor = (mockId: string, sk: Skill): SectionalBest => {
    const done = (attempts ?? []).filter((a) => a.mock_id === mockId && a.status === "submitted");
    if (!done.length) return null;
    const pick = (a: (typeof done)[number]) => sk === "listening" ? { band: a.listening_band, correct: a.listening_correct, total: a.listening_total } : { band: a.reading_band, correct: a.reading_correct, total: a.reading_total };
    const best = done.map(pick).sort((x, y) => Number(y.band ?? -1) - Number(x.band ?? -1))[0];
    return { ...best, tries: done.length };
  };
  const blockedIssues = edit && searchParams.blocked && /^[0-9a-f-]{36}$/i.test(searchParams.blocked) ? (await checkMockTest(supabase, searchParams.blocked)).issues : [];
  const q = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ mode, skill: mode === "sectional" ? skill : undefined, level: searchParams.level, q: searchParams.q, type: searchParams.type, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `?${p}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold"><T>Mock Tests</T></h1>
        <Link href="/mock-test/results" className="inline-flex min-h-10 items-center rounded-full border border-slate-300 px-4 text-sm font-semibold dark:border-slate-700"><T>My scores</T> →</Link>
      </div>
      {searchParams.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-800">{searchParams.error}</p>}
      <div className="inline-flex rounded-2xl bg-white p-1 shadow-sm dark:bg-slate-900">
        {(["full", "sectional"] as const).map((m) => <Link key={m} href={q({ mode: m })} className={`rounded-xl px-5 py-2.5 font-semibold ${mode === m ? "bg-indigo-950 text-white" : "text-slate-700 dark:text-slate-300"}`}>{m === "full" ? <T>{"Full mock test"}</T> : <T>{"Sectional"}</T>}</Link>)}
      </div>
      {mode === "sectional" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="tablist" aria-label="Skill">
          {SECTION_TABS.map(({ key, label, Icon, tone, ring }) => {
            const on = skill === key;
            const n = (data ?? []).filter((m) => m.mode === "sectional" && m.skill === key).length;
            return (
              <Link key={key} href={q({ skill: key, mode: "sectional" })} role="tab" aria-selected={on}
                className={`flex items-center gap-3 rounded-2xl border-2 bg-white p-4 transition dark:bg-slate-900 ${on ? `${ring} shadow-md` : "border-transparent hover:border-slate-200 dark:hover:border-slate-700"}`}>
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white`}><Icon size={20} aria-hidden /></span>
                <span><span className="block font-bold"><T>{label}</T></span><span className="text-sm text-slate-500">{n} {n === 1 ? <T>{"test"}</T> : <T>{"tests"}</T>}</span></span>
              </Link>
            );
          })}
        </div>
      )}
      {edit && (mode === "sectional" ? (
        <details className="group rounded-2xl border-2 border-indigo-200 bg-white shadow-sm dark:border-indigo-900 dark:bg-slate-900" open={!list.length}>
          <summary className="no-marker flex cursor-pointer list-none items-center gap-3 p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white" aria-hidden>⇪</span>
            <span className="flex-1"><span className="block font-bold">{skill === "listening" ? "Upload a Listening test (MP3 + PDF)" : skill === "writing" ? "Upload a Writing test (PDF)" : skill === "speaking" ? "Upload a Speaking test (PDF)" : "Upload a Reading test (PDF)"}</span>
              <span className="text-sm text-slate-500">The text and the questions open side by side: check them, add the answers and press Publish.</span></span>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700 group-open:hidden">Open</span>
          </summary>
          <div className="border-t border-slate-200 p-4 text-slate-900 dark:border-slate-800">
            <PdfImporter key={skill} afterSave={`/mock-test/mock-tests?mode=sectional&skill=${skill}`} skill={skill} />
          </div>
        </details>
      ) : (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-indigo-200 bg-white p-4 dark:border-indigo-900 dark:bg-slate-900">
          <span className="flex-1 text-sm"><b>Build a full mock test</b> from uploaded Listening, Reading, Writing and Speaking parts: give it a name, then pick the sets.</span>
          <Link href="/admin/portal_mock_tests/new?mode=full" className="inline-flex min-h-10 items-center rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">+ New full mock test</Link>
        </div>
      ))}
      {blockedIssues.length > 0 && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          <p className="font-bold"><T>Not published yet — fill these in first</T>:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{blockedIssues.map((i, n) => <li key={n}>{i.text}</li>)}</ul>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-semibold text-slate-500"><T>Difficulty</T></span>
        <Link href={q({ level: undefined })} className={chip(!searchParams.level)}><T>All</T></Link>
        {LEVELS.map(([l, dot]) => (
          <Link key={l} href={q({ level: l })} className={`${chip(searchParams.level === l)} gap-2 capitalize`}><span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden /><T>{l}</T></Link>
        ))}
      </div>
      {mode === "sectional" && (
        <form className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="mode" value="sectional" /><input type="hidden" name="skill" value={skill} />
          {searchParams.level && <input type="hidden" name="level" value={searchParams.level} />}
          <TInput name="q" defaultValue={searchParams.q ?? ""} placeholder="Search tests"
            className="min-h-10 min-w-[12rem] flex-1 rounded-full border border-slate-300 bg-white px-4 text-sm dark:border-slate-700 dark:bg-slate-900 sm:flex-none" />
          <select name="type" defaultValue={searchParams.type ?? ""} aria-label="Find tests containing"
            className="min-h-10 rounded-full border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900">
            <TOption value="">Any question type</TOption>
            {(typesHere.length ? typesHere : (Object.keys(QUESTION_TYPES) as QuestionType[]).filter((t) => t !== "speaking_question")).map((t) => (
              <TOption key={t} value={t}>{QUESTION_TYPES[t as QuestionType]?.label ?? t}</TOption>
            ))}
          </select>
          <button className="min-h-10 rounded-full bg-indigo-950 px-5 text-sm font-semibold text-white"><T>Find</T></button>
          <TextsPen keys={["Search tests", "Any question type", ...(typesHere as QuestionType[]).map((t) => QUESTION_TYPES[t]?.label ?? t)]} />
          {(searchParams.q || searchParams.type) && <Link href={q({ q: undefined, type: undefined })} className="text-sm font-semibold text-slate-500 hover:text-slate-800"><T>Clear</T></Link>}
        </form>
      )}

      {list.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900"><T>No tests here yet.</T></p>
      ) : (
        mode === "sectional" ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((m, i) => {
              const mine = (attempts ?? []).filter((a) => a.mock_id === m.id);
              const used = mine.filter((a) => a.status === "submitted").length;
              return (
                <SectionalCard key={m.id} index={i + 1} id={m.id} title={m.title} skill={skill} level={m.level}
                  minutes={m[`${skill}_minutes` as "reading_minutes"]} parts={partsByMock.get(m.id) ?? []} best={bestFor(m.id, skill)}
                  locked={m.is_premium && !paid} inProgress={mine.some((a) => a.status === "in_progress")}
                  attemptsLeft={m.max_attempts != null ? Math.max(0, m.max_attempts - used) : null}
                  admin={edit ? { status: m.status, back: `/mock-test/mock-tests?mode=sectional&skill=${skill}`, canPublish: skill === "reading" } : undefined} />
              );
            })}
          </div>
        ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((m) => {
            const mine = (attempts ?? []).filter((a) => a.mock_id === m.id);
            const open = mine.find((a) => a.status === "in_progress");
            const used = mine.filter((a) => a.status === "submitted").length;
            const left = m.max_attempts != null ? Math.max(0, m.max_attempts - used) : null;
            const locked = m.is_premium && !paid;
            const notYet = m.opens_at && new Date(m.opens_at) > new Date();
            const closed = m.closes_at && new Date(m.closes_at) < new Date();
            const skills = m.mode === "full" ? (["listening", "reading", "writing", "speaking"] as const) : [m.skill as keyof typeof ICONS];
            return (
              <article key={m.id} className="relative flex flex-col rounded-2xl border border-slate-200 border-l-4 border-l-indigo-900 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">{m.category ? m.category : <T>{"Mock test"}</T>}</p>
                  {open && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800"><T>In progress</T></span>}
                  {m.is_premium && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700"><T>★ Premium</T></span>}
                </div>
                <h2 className="mt-1 flex flex-wrap items-center gap-2 text-lg font-bold">{m.title}<RowPen table="portal_mock_tests" id={m.id} title="Edit this card" fields={[{ field: "title", label: "Test title", value: m.title }, { field: "category", label: "Small text above the title", value: m.category }]} />{edit && <DraftBadge status={m.status} />}</h2>
                <div className="mt-2 flex items-center gap-1.5">
                  {LEVEL_BARS[m.level as keyof typeof LEVEL_BARS].map((c, i) => <span key={i} className={`h-1.5 w-5 rounded-full ${c}`} />)}
                  <span className="ml-1 text-sm capitalize text-slate-500"><T>{m.level}</T></span>
                </div>
                <div className="mt-3 flex gap-1.5">
                  {skills.map((s) => { const I = ICONS[s]; return <span key={s} title={s} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><I size={15} aria-hidden /></span>; })}
                  {m.mode === "sectional" && <span className="ml-1 self-center text-sm text-slate-500">{m[`${m.skill}_minutes` as "reading_minutes"]} <T>min</T></span>}
                </div>
                {left != null && <p className="mt-2 text-sm text-slate-500">{left} {left === 1 ? <T>{"attempt left"}</T> : <T>{"attempts left"}</T>}</p>}
                <div className="mt-auto space-y-2 pt-4">
                  {edit && <EditPill href={`/mock-test/edit/mock/${m.id}`} label="Edit text & answers" className="min-h-10 w-full justify-center !rounded-xl !bg-indigo-600 !text-sm" />}
                  {locked ? <p className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-semibold text-slate-600"><Lock size={15} /> <T>Premium — ask the academy</T></p>
                    : notYet ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600"><T>Opens</T> {new Date(m.opens_at!).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" })}</p>
                    : closed ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600"><T>Closed</T></p>
                    : left === 0 && !open ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600"><T>No attempts left</T></p>
                    : <StartButton kind="mock" id={m.id} label={open ? "Resume test" : "Start test"} />}
                </div>
              </article>
            );
          })}
        </div>
        )
      )}
    </div>
  );
}
