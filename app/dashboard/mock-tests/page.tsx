import type { Metadata } from "next";
import Link from "next/link";
import { Clock } from "lucide-react";
import { AttemptRow, Card, Empty, PageTitle, Stat } from "@/components/dashboard/ui";
import { requireUser } from "@/lib/auth/session";
import { getAttempts, getPublishedMockTests } from "@/lib/dashboard/data";

export const metadata: Metadata = { title: "Mock tests" };

export default async function MyMockTestsPage() {
  const { supabase } = await requireUser("/dashboard/mock-tests");
  const [tests, attempts] = await Promise.all([getPublishedMockTests(supabase), getAttempts(supabase, { limit: 50 })]);

  const submitted = attempts.filter((a) => a.status === "submitted" && a.percent != null);
  const avg = submitted.length ? Math.round(submitted.reduce((s, a) => s + a.percent!, 0) / submitted.length) : null;
  const best = submitted.length ? Math.max(...submitted.map((a) => a.percent!)) : null;
  const inProgress = new Map(attempts.filter((a) => a.status === "in_progress" && a.testSlug).map((a) => [a.testSlug!, a]));
  const bestByTest = new Map<string, number>();
  for (const a of submitted) if (a.testSlug) bestByTest.set(a.testSlug, Math.max(bestByTest.get(a.testSlug) ?? 0, a.percent!));

  return (
    <>
      <PageTitle title="Mock tests" subtitle="Practise under timed conditions and track your scores." />
      <Link href="/dashboard/practice" className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-primary to-rose-700 p-4 text-white shadow-soft">
        <span><span className="block font-bold">Cambridge IELTS Practice Library</span><span className="text-sm text-rose-100">96 Listening &amp; Reading tests (Cambridge 10–21) for Explotar students</span></span>
        <span className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-bold text-primary">Open →</span>
      </Link>

      <div className="mb-8 grid grid-cols-3 gap-4">
        <Stat label="Tests taken" value={submitted.length} />
        <Stat label="Average" value={avg == null ? "—" : `${avg}%`} />
        <Stat label="Best" value={best == null ? "—" : `${best}%`} />
      </div>

      <Card title="Available tests" className="mb-6">
        {tests.length === 0 ? (
          <Empty>Mock tests are coming soon.</Empty>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {tests.map((t) => {
              const open = inProgress.get(t.slug);
              const bestHere = bestByTest.get(t.slug);
              return (
                <li key={t.id} className="flex flex-col rounded-xl border border-slate-200 p-5">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
                    {t.module} · <Clock size={13} aria-hidden /> {t.durationMinutes} min
                    <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] ${t.isPublic ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{t.isPublic ? "Free" : t.canTake ? "Unlocked" : "🔒 Students only"}</span>
                  </p>
                  <h3 className="mt-2 font-bold text-slate-950">{t.title}</h3>
                  {t.description && <p className="mt-1 text-sm text-slate-600">{t.description}</p>}
                  <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                    {t.canTake ? (
                      <Link
                        href={`/mock-test/${t.slug}`}
                        className={`inline-flex min-h-tap items-center rounded-full px-5 text-sm font-semibold ${open ? "bg-amber-50 text-amber-800 hover:bg-amber-100" : "bg-primary text-white hover:bg-rose-700"}`}
                      >
                        {open ? "Continue" : bestHere != null ? "Retake" : "Start test"}
                      </Link>
                    ) : (
                      <Link href={`/mock-test/${t.slug}`} className="inline-flex min-h-tap items-center rounded-full bg-slate-100 px-5 text-sm font-semibold text-slate-600">🔒 Locked</Link>
                    )}
                    {bestHere != null && <span className="text-sm text-slate-500">Best: <b className="text-slate-900">{bestHere}%</b></span>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card title="My results">
        {attempts.length === 0 ? (
          <Empty>You haven&apos;t taken a mock test yet.</Empty>
        ) : (
          <ul className="space-y-3">{attempts.map((a) => <AttemptRow key={a.id} a={a} />)}</ul>
        )}
      </Card>
    </>
  );
}
