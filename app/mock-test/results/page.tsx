import { T } from "@/components/mock-portal/portal-text";
import Link from "next/link";
import { requirePortal } from "@/lib/auth/session";
import { fmtBand } from "@/lib/portal/paper";

export const metadata = { title: "My results" };

type Row = { id: string; kind: string; status: string; started_at: string; submitted_at: string | null;
  listening_band: number | null; reading_band: number | null; writing_band: number | null; speaking_band: number | null; overall_band: number | null;
  listening_correct: number | null; listening_total: number | null; reading_correct: number | null; reading_total: number | null;
  portal_mock_tests: { title: string; manual_marking: boolean } | null; practice_sets: { title: string; skill: string } | null; marked_at: string | null; results: unknown };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });

export default async function Results() {
  const { supabase, user } = await requirePortal("/mock-test/results");
  const { data } = await supabase.from("portal_attempts")
    .select("id, kind, status, started_at, submitted_at, listening_band, reading_band, writing_band, speaking_band, overall_band, listening_correct, listening_total, reading_correct, reading_total, marked_at, results, portal_mock_tests(title, manual_marking), practice_sets(title, skill)")
    .eq("profile_id", user.id).order("started_at", { ascending: false }).limit(100).returns<Row[]>();
  const rows = data ?? [];
  const done = rows.filter((r) => r.status === "submitted" && r.kind === "mock").slice(0, 5);
  const avg = (k: "listening_band" | "reading_band" | "writing_band" | "speaking_band") => {
    const v = done.map((r) => r[k]).filter((x): x is number => x != null);
    return v.length ? Math.round((v.reduce((a, b) => a + Number(b), 0) / v.length) * 2) / 2 : null;
  };
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold"><T>My results</T></h1>
      <section className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-bold"><T>Average of last</T> {done.length} {done.length === 1 ? <T>{"mock test"}</T> : <T>{"mock tests"}</T>}</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([["Listening", "listening_band", "from-sky-500 to-blue-600"], ["Reading", "reading_band", "from-emerald-500 to-green-600"], ["Writing", "writing_band", "from-orange-400 to-orange-600"], ["Speaking", "speaking_band", "from-pink-500 to-rose-600"]] as const).map(([l, k, c]) => (
            <div key={k} className={`rounded-2xl bg-gradient-to-br ${c} p-4 text-white`}><p className="text-sm text-white/85"><T>{l}</T></p><p className="text-3xl font-bold">{fmtBand(avg(k))}</p></div>
          ))}
        </div>
      </section>
      {rows.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600 dark:border-slate-700 dark:bg-slate-900"><T>No attempts yet.</T> <Link href="/mock-test/mock-tests" className="font-semibold text-primary"><T>Take a mock test</T> →</Link></p>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={r.status === "submitted" ? `/mock-test/results/${r.id}` : `/mock-test/attempt/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800">
                <span className="min-w-[12rem] flex-1">
                  <span className="block font-semibold">{r.portal_mock_tests?.title ?? r.practice_sets?.title ?? <T>{"Test"}</T>}</span>
                  <span className="text-sm text-slate-500">{r.kind === "mock" ? <T>{"Mock test"}</T> : <T>{"Practice"}</T>}{r.kind === "mock" ? "" : <span className="capitalize"> · <T>{r.practice_sets?.skill ?? ""}</T></span>} · {fmt(r.submitted_at ?? r.started_at)}</span>
                </span>
                {r.status === "submitted" ? (
                  <span className="flex flex-wrap gap-1.5 text-sm">
                    {r.status === "submitted" && r.results === null && <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800"><T>Waiting for teacher</T></span>}
                    {r.listening_total != null && <span className="rounded-full bg-sky-50 px-2.5 py-1 font-semibold text-sky-700">L {fmtBand(r.listening_band)}</span>}
                    {r.reading_total != null && <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">R {fmtBand(r.reading_band)}</span>}
                    {r.writing_band != null && <span className="rounded-full bg-orange-50 px-2.5 py-1 font-semibold text-orange-700">W {fmtBand(r.writing_band)}</span>}
                    <span className="font-semibold text-primary"><T>Report</T> →</span>
                  </span>
                ) : <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-semibold text-amber-800"><T>In progress · Resume</T></span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
