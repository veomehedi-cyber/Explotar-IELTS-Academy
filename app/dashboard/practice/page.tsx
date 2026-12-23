import { KeepForm } from "@/components/ui/keep-form";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck, CheckCircle2, ExternalLink, Headphones, Lock, MessageCircle, RotateCcw } from "lucide-react";
import { PageTitle, Stat } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/session";
import { formatBand, rawToBand } from "@/lib/ielts-bands";
import { site } from "@/lib/site";
import { savePracticeResult } from "./actions";

export const metadata: Metadata = { title: "Practice library" };
export const dynamic = "force-dynamic";

type Test = { id: string; module: "listening" | "reading"; book: number; test_no: number; title: string; url: string };
type Progress = { test_id: string; raw_score: number | null; done_at: string };

const MODULES = [
  { id: "listening", label: "Listening", Icon: Headphones },
  { id: "reading", label: "Reading", Icon: BookOpenCheck },
] as const;

export default async function PracticePage(props: { searchParams: Promise<{ module?: string }> }) {
  const searchParams = await props.searchParams;
  const { supabase, profile } = await requireUser("/dashboard/practice");
  const approved = Boolean(profile?.is_approved || profile?.role === "admin");

  if (!approved) {
    return (
      <>
        <PageTitle title="Practice library" subtitle="Cambridge IELTS 10–21 Listening & Reading tests for Explotar students." />
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-primary"><Lock size={26} aria-hidden /></span>
          <h2 className="mt-4 font-bangla text-xl font-bold text-slate-950">শুধু Explotar-এর ভর্তিকৃত শিক্ষার্থীদের জন্য</h2>
          <p className="mx-auto mt-2 max-w-md font-bangla text-slate-600">
            আপনার অ্যাকাউন্ট অনুমোদন হলেই এখানে ৯৬টি Cambridge IELTS প্র্যাকটিস টেস্ট খুলে যাবে। ভর্তি হয়ে থাকলে অনুমোদনের জন্য আমাদের জানান।
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Please approve my account for the practice library.")}`} target="_blank" rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-600 px-6 font-bold text-white"><MessageCircle size={18} aria-hidden /> অনুমোদন চাই</a>
            <Link href="/admission" className="inline-flex min-h-12 items-center rounded-full border border-slate-300 px-6 font-semibold">ভর্তি হন</Link>
          </div>
        </div>
      </>
    );
  }

  const module = searchParams.module === "reading" ? "reading" : "listening";
  const [{ data: tests }, { data: progress }] = await Promise.all([
    supabase.from("practice_tests").select("id, module, book, test_no, title, url").eq("module", module)
      .order("book", { ascending: false }).order("test_no", { ascending: true }).returns<Test[]>(),
    supabase.from("practice_progress").select("test_id, raw_score, done_at").returns<Progress[]>(),
  ]);
  const list = tests ?? [];
  const done = new Map((progress ?? []).map((p) => [p.test_id, p]));
  const doneHere = list.filter((t) => done.has(t.id));
  const bands = doneHere.map((t) => done.get(t.id)!.raw_score).filter((r): r is number => r != null)
    .map((r) => rawToBand(module, "academic", r)).filter((b): b is number => b != null);
  const avg = bands.length ? bands.reduce((a, b) => a + b, 0) / bands.length : null;
  const best = bands.length ? Math.max(...bands) : null;
  const books = [...new Set(list.map((t) => t.book))];

  return (
    <>
      <PageTitle title="Practice library" subtitle="Cambridge IELTS Academic tests. Open a test, finish it, then save your score here to track progress." />

      <div className="mb-6 flex gap-2" role="tablist" aria-label="Module">
        {MODULES.map(({ id, label, Icon }) => (
          <Link key={id} href={`/dashboard/practice?module=${id}`} role="tab" aria-selected={module === id}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold ${module === id ? "bg-primary text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-primary"}`}>
            <Icon size={16} aria-hidden /> {label}
          </Link>
        ))}
      </div>

      <div className="mb-8 grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="Tests done" value={`${doneHere.length}/${list.length}`} />
        <Stat label="Average band" value={avg == null ? "—" : formatBand(Math.round(avg * 2) / 2)} />
        <Stat label="Best band" value={best == null ? "—" : formatBand(best)} />
      </div>

      <div className="space-y-5">
        {books.map((book) => (
          <section key={book} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="mb-3 flex items-center justify-between gap-3 font-bold text-slate-950">
              <span>Cambridge IELTS {book}</span>
              <span className="text-xs font-semibold text-slate-500">{list.filter((t) => t.book === book && done.has(t.id)).length}/4 done</span>
            </h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {list.filter((t) => t.book === book).map((t) => {
                const p = done.get(t.id);
                const band = p?.raw_score != null ? rawToBand(module, "academic", p.raw_score) : null;
                return (
                  <li key={t.id} className={`rounded-xl border p-3 sm:p-4 ${p ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">Test {t.test_no}</p>
                        {p ? (
                          <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-emerald-700"><CheckCircle2 size={15} aria-hidden />
                            {p.raw_score != null ? `${p.raw_score}/40 · Band ${band != null ? formatBand(band) : "—"}` : "Done"}</p>
                        ) : <p className="mt-0.5 text-sm text-slate-500">Not started</p>}
                      </div>
                      <a href={t.url} target="_blank" rel="noopener" className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-white hover:bg-rose-700">
                        {p ? "Retake" : "Start"} <ExternalLink size={14} aria-hidden />
                      </a>
                    </div>
                    <KeepForm action={savePracticeResult} className="mt-3 flex flex-wrap items-center gap-2">
                      <input type="hidden" name="test_id" value={t.id} />
                      <input type="hidden" name="module" value={module} />
                      <label className="sr-only" htmlFor={`s-${t.id}`}>Correct answers out of 40</label>
                      <input id={`s-${t.id}`} name="raw_score" inputMode="numeric" pattern="[0-9]*" defaultValue={p?.raw_score ?? ""} placeholder="Score /40"
                        className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base" />
                      <button name="intent" value="save" className="min-h-10 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white">{p ? "Update" : "Save"}</button>
                      {p && (
                        <button name="intent" value="clear" aria-label="Clear result" className="inline-flex min-h-10 items-center rounded-full px-2 text-slate-500 hover:text-rose-700"><RotateCcw size={15} aria-hidden /></button>
                      )}
                    </KeepForm>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-6 text-xs text-slate-500">Tests open on engnovate.com in a new tab. Cambridge IELTS is published by Cambridge University Press &amp; Assessment.</p>
    </>
  );
}
