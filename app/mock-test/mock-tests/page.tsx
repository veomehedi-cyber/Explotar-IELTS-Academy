import Link from "next/link";
import { BookOpen, Headphones, Lock, Mic, PenLine } from "lucide-react";
import { StartButton } from "@/components/mock-portal/start-button";
import { requirePortal } from "@/lib/auth/session";
import { getPortalSettings } from "@/lib/portal/settings-load";
import { redirect } from "next/navigation";

export const metadata = { title: "Mock Tests" };

type Mock = { id: string; title: string; mode: string; skill: string | null; category: string | null; level: string; is_premium: boolean; max_attempts: number | null;
  opens_at: string | null; closes_at: string | null; listening_minutes: number; reading_minutes: number; writing_minutes: number; speaking_minutes: number; portal_mock_items: { count: number }[] };

const ICONS = { listening: Headphones, reading: BookOpen, writing: PenLine, speaking: Mic } as const;
const LEVEL_BARS = { easy: ["bg-emerald-500", "bg-slate-200", "bg-slate-200"], medium: ["bg-amber-500", "bg-amber-500", "bg-slate-200"], hard: ["bg-rose-500", "bg-rose-500", "bg-rose-500"] } as const;
const chip = (on: boolean) => `inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold ${on ? "bg-indigo-950 text-white" : "bg-white text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`;

export default async function MockTests({ searchParams }: { searchParams: { mode?: string; cat?: string; level?: string; error?: string } }) {
  const { supabase, user, profile } = await requirePortal("/mock-test/mock-tests");
  if ((await getPortalSettings()).sections["mock-tests"] === false) redirect("/mock-test");
  const mode = searchParams.mode === "sectional" ? "sectional" : "full";
  const [{ data }, { data: attempts }, { data: cats }, { data: plan }] = await Promise.all([
    supabase.from("portal_mock_tests").select("id, title, mode, skill, category, level, is_premium, max_attempts, opens_at, closes_at, listening_minutes, reading_minutes, writing_minutes, speaking_minutes, portal_mock_items(count)")
      .eq("status", "published").order("sort_order").order("created_at", { ascending: false }).returns<Mock[]>(),
    supabase.from("portal_attempts").select("id, mock_id, status").eq("profile_id", user.id).eq("kind", "mock"),
    supabase.from("portal_tags").select("name").eq("kind", "category").order("sort_order"),
    profile?.plan_id ? supabase.from("plans").select("plan_type").eq("id", profile.plan_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const paid = profile?.role !== "student" || plan?.plan_type === "paid";
  const list = (data ?? []).filter((m) => m.mode === mode && (!searchParams.cat || m.category === searchParams.cat) && (!searchParams.level || m.level === searchParams.level));
  const q = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ mode, cat: searchParams.cat, level: searchParams.level, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `?${p}`;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Mock Tests</h1>
        <Link href="/mock-test/results" className="inline-flex min-h-10 items-center rounded-full border border-slate-300 px-4 text-sm font-semibold dark:border-slate-700">My scores →</Link>
      </div>
      {searchParams.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-800">{searchParams.error}</p>}
      <div className="inline-flex rounded-2xl bg-white p-1 shadow-sm dark:bg-slate-900">
        {(["full", "sectional"] as const).map((m) => <Link key={m} href={q({ mode: m })} className={`rounded-xl px-5 py-2.5 font-semibold ${mode === m ? "bg-indigo-950 text-white" : "text-slate-700 dark:text-slate-300"}`}>{m === "full" ? "Full mock test" : "Sectional"}</Link>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={q({ cat: undefined })} className={chip(!searchParams.cat)}>All</Link>
        {(cats ?? []).map((c) => <Link key={c.name} href={q({ cat: c.name })} className={chip(searchParams.cat === c.name)}>{c.name}</Link>)}
        <span className="mx-1 w-px bg-slate-300" aria-hidden />
        {["easy", "medium", "hard"].map((l) => <Link key={l} href={q({ level: searchParams.level === l ? undefined : l })} className={`${chip(searchParams.level === l)} capitalize`}>{l}</Link>)}
      </div>

      {list.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900">No {mode === "full" ? "full" : "sectional"} mock tests here yet.</p>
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
              <article key={m.id} className="flex flex-col rounded-2xl border border-slate-200 border-l-4 border-l-indigo-900 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">{m.category ?? "Mock test"}</p>
                  {open && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">In progress</span>}
                  {m.is_premium && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">★ Premium</span>}
                </div>
                <h2 className="mt-1 text-lg font-bold">{m.title}</h2>
                <div className="mt-2 flex items-center gap-1.5">
                  {LEVEL_BARS[m.level as keyof typeof LEVEL_BARS].map((c, i) => <span key={i} className={`h-1.5 w-5 rounded-full ${c}`} />)}
                  <span className="ml-1 text-sm capitalize text-slate-500">{m.level}</span>
                </div>
                <div className="mt-3 flex gap-1.5">
                  {skills.map((s) => { const I = ICONS[s]; return <span key={s} title={s} className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"><I size={15} aria-hidden /></span>; })}
                  {m.mode === "sectional" && <span className="ml-1 self-center text-sm text-slate-500">{m[`${m.skill}_minutes` as "reading_minutes"]} min</span>}
                </div>
                {left != null && <p className="mt-2 text-sm text-slate-500">{left} attempt{left === 1 ? "" : "s"} left</p>}
                <div className="mt-auto pt-4">
                  {locked ? <p className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-semibold text-slate-600"><Lock size={15} /> Premium — ask the academy</p>
                    : notYet ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600">Opens {new Date(m.opens_at!).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" })}</p>
                    : closed ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600">Closed</p>
                    : left === 0 && !open ? <p className="rounded-xl bg-slate-100 py-3 text-center text-sm font-semibold text-slate-600">No attempts left</p>
                    : <StartButton kind="mock" id={m.id} label={open ? "Resume test" : "Start test"} />}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
