import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, CalendarDays, CheckCircle2, RotateCcw, Search } from "lucide-react";
import { VocabDeck } from "@/components/mock-portal/vocab-deck";
import { requirePortal } from "@/lib/auth/session";
import { getPortalSettings } from "@/lib/portal/settings-load";
import { wordPen, dhakaToday, VOCAB_COLUMNS, wordsForDay, type VocabCard } from "@/lib/portal/vocab";
import { T, RowPen, TextsPen, TInput } from "@/components/mock-portal/portal-text";

export const metadata = { title: "Vocab Bank" };

type Progress = { word_id: string; status: string; box: number; next_review: string };
const tabCls = (on: boolean) => `inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${on ? "bg-indigo-950 text-white" : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`;

export default async function VocabBank(
  props: { searchParams: Promise<{ tab?: string; topic?: string; q?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase, user } = await requirePortal("/mock-test/vocabulary");
  if ((await getPortalSettings()).sections.vocabulary === false) redirect("/mock-test");
  const tab = ["review", "bank", "mine"].includes(searchParams.tab ?? "") ? searchParams.tab! : "today";

  const [{ data: words }, { data: prog }] = await Promise.all([
    supabase.from("vocab_words").select(VOCAB_COLUMNS).eq("status", "published").order("sort_order").order("word").returns<VocabCard[]>(),
    supabase.from("user_vocab").select("word_id, status, box, next_review").eq("profile_id", user.id).returns<Progress[]>(),
  ]);
  const all = words ?? [];
  const progress = new Map((prog ?? []).map((p) => [p.word_id, p]));
  const today = dhakaToday();
  const todays = wordsForDay(all);
  const due = all.filter((w) => { const p = progress.get(w.id); return p && p.status !== "known" && p.next_review <= today; });
  const known = (prog ?? []).filter((p) => p.status === "known").length;
  const learning = (prog ?? []).filter((p) => p.status !== "known").length;
  const topics = Array.from(new Set(all.map((w) => w.topic ?? "Other")));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold"><T>Vocab Bank</T></h1>
        <p className="text-slate-500">{todays.length} <T>new IELTS words every day · tap a card to flip it</T></p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["Words", all.length, "from-indigo-600 to-violet-700"], ["Learning", learning, "from-amber-400 to-orange-500"], ["Known", known, "from-emerald-500 to-green-600"], ["Due today", due.length, "from-rose-500 to-pink-600"]].map(([l, n, c]) => (
          <div key={String(l)} className={`rounded-2xl bg-gradient-to-br ${c} p-4 text-white`}><p className="text-sm text-white/85"><T>{String(l)}</T></p><p className="text-3xl font-bold">{n}</p></div>
        ))}
      </div>

      <nav className="flex flex-wrap gap-1 rounded-2xl bg-white p-1.5 shadow-sm dark:bg-slate-900" aria-label="Vocab Bank">
        <Link href="?tab=today" className={tabCls(tab === "today")}><CalendarDays size={16} /> <T>Today&apos;s words</T></Link>
        <Link href="?tab=review" className={tabCls(tab === "review")}><RotateCcw size={16} /> <T>Review</T> {due.length > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-xs text-white">{due.length}</span>}</Link>
        <Link href="?tab=bank" className={tabCls(tab === "bank")}><BookOpen size={16} /> <T>Word bank</T></Link>
        <Link href="?tab=mine" className={tabCls(tab === "mine")}><CheckCircle2 size={16} /> <T>My words</T></Link>
      </nav>

      {tab === "today" && <VocabDeck cards={todays} emptyText="No words yet." doneHref={due.length ? "?tab=review" : undefined} />}
      {tab === "review" && <VocabDeck cards={due} emptyText="Nothing to review today. Learn today's words first, then they come back here on the right day." />}

      {tab === "bank" && (() => {
        const q = (searchParams.q ?? "").trim().toLowerCase();
        const topic = searchParams.topic;
        if (!topic && !q) {
          return (
            <div className="space-y-4">
              <form className="flex max-w-md gap-2"><input type="hidden" name="tab" value="bank" />
                <TInput name="q" placeholder="Search a word or Bangla meaning" className="min-h-11 w-full rounded-full border border-slate-300 bg-white px-4 dark:border-slate-700 dark:bg-slate-900" />
                <button className="inline-flex min-h-11 items-center rounded-full bg-indigo-950 px-4 text-white" aria-label="Search"><Search size={16} /></button><TextsPen keys={["Search a word or Bangla meaning"]} />
              </form>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {topics.map((t) => {
                  const list = all.filter((w) => (w.topic ?? "Other") === t);
                  const k = list.filter((w) => progress.get(w.id)?.status === "known").length;
                  return (
                    <Link key={t} href={`?tab=bank&topic=${encodeURIComponent(t)}`} className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900">
                      <p className="font-bold"><T>{t}</T></p>
                      <p className="text-sm text-slate-500">{list.length} <T>words</T> · {k} <T>known</T></p>
                      <div className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${list.length ? (k / list.length) * 100 : 0}%` }} /></div>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        }
        const list = all.filter((w) => (topic ? (w.topic ?? "Other") === topic : true) && (!q || w.word.toLowerCase().includes(q) || w.bangla.includes(q)));
        return (
          <div className="space-y-4">
            <Link href="?tab=bank" className="text-sm font-semibold text-primary">← <T>All topics</T></Link>
            <h2 className="text-xl font-bold">{topic ? <T>{topic}</T> : <><T>Search</T>: {q}</>} <span className="text-base font-normal text-slate-500">({list.length})</span></h2>
            <VocabDeck cards={list} emptyText="No words found." />
          </div>
        );
      })()}

      {tab === "mine" && (() => {
        const mine = all.filter((w) => progress.has(w.id));
        return mine.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900"><T>Words you practise appear here.</T></p>
        ) : (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {mine.map((w) => {
              const p = progress.get(w.id)!;
              return (
                <li key={w.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span className="min-w-[10rem] flex-1"><b>{w.word}</b><RowPen {...wordPen(w)} /> <span className="text-sm text-slate-500">{w.ipa}</span><span className="block font-bangla text-sm text-slate-600 dark:text-slate-400">{w.bangla}</span></span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.status === "known" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{p.status === "known" ? <T>{"Known"}</T> : <><T>Learning · next</T> {p.next_review <= today ? <T>{"today"}</T> : new Date(`${p.next_review}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</>}</span>
                </li>
              );
            })}
          </ul>
        );
      })()}
    </div>
  );
}
