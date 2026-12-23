import Link from "next/link";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { requireAdmin } from "@/lib/auth/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Test results | Admin" };

type Row = {
  id: string; kind: string; submitted_at: string | null; marked_at: string | null; writing: Record<string, string> | null; results: Record<string, boolean> | null;
  listening_correct: number | null; listening_total: number | null; reading_correct: number | null; reading_total: number | null;
  listening_band: number | null; reading_band: number | null; writing_band: number | null; speaking_band: number | null;
  profiles: { full_name: string | null; email: string | null } | null;
  portal_mock_tests: { title: string; manual_marking: boolean } | null; practice_sets: { title: string } | null;
};
const PAGE = 50;
const band = (b: number | null) => (b == null ? "—" : Number(b).toFixed(1));

/** Every submitted test: who, which test, how many right and wrong. */
export default async function AdminResults(
  props: { searchParams: Promise<{ q?: string; page?: string; marked?: string }> }
) {
  const searchParams = await props.searchParams;
  const { supabase } = await requireAdmin("/admin/mock-test/results");
  const page = Math.max(1, Number(searchParams.page) || 1);
  const { data, count } = await supabase.from("portal_attempts")
    .select("id, kind, submitted_at, marked_at, writing, results, listening_correct, listening_total, reading_correct, reading_total, listening_band, reading_band, writing_band, speaking_band, profiles(full_name, email), portal_mock_tests(title, manual_marking), practice_sets(title)", { count: "exact" })
    .eq("status", "submitted").order("submitted_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1)
    .returns<Row[]>();
  const q = (searchParams.q ?? "").trim().toLowerCase();
  const rows = (data ?? []).filter((r) => !q || [r.profiles?.full_name, r.profiles?.email, r.portal_mock_tests?.title, r.practice_sets?.title].some((v) => v?.toLowerCase().includes(q)));
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));

  return (
    <>
      <MockAdminTabs />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Test results</h1>
          <p className="mt-1 text-sm text-slate-600">Every test a student submitted. Tests uploaded as PDF are marked here by a teacher (Mark now); other tests are marked automatically.</p>
        </div>
        <form className="flex gap-2">
          <input name="q" defaultValue={searchParams.q} placeholder="Search student or test" className="min-h-10 rounded-full border border-slate-300 bg-white px-4 text-sm" />
          <button className="min-h-10 rounded-full bg-slate-900 px-4 text-sm font-semibold text-white">Search</button>
        </form>
      </div>

      {searchParams.marked && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-800">Marks saved. The student can see the result now.</p>}
      {rows.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">No submitted tests yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Test</th><th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-center">Correct</th><th className="px-4 py-3 text-center">Wrong</th><th className="px-4 py-3 text-center">Band</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                // Waiting: no marks yet, or essays / recordings nobody has reviewed.
                const pending = r.results === null || (!r.marked_at && Object.values(r.writing ?? {}).some((v) => String(v).trim()));
                const teacherMarked = pending || Boolean(r.marked_at) || Boolean(r.portal_mock_tests?.manual_marking);
                const correct = (r.listening_correct ?? 0) + (r.reading_correct ?? 0);
                const total = (r.listening_total ?? 0) + (r.reading_total ?? 0);
                const bands = [r.listening_band != null && `L ${band(r.listening_band)}`, r.reading_band != null && `R ${band(r.reading_band)}`,
                  r.writing_band != null && `W ${band(r.writing_band)}`, r.speaking_band != null && `S ${band(r.speaking_band)}`].filter(Boolean).join(" · ");
                return (
                  <tr key={r.id} className="border-t border-slate-100 align-top">
                    <td className="px-4 py-3"><span className="block font-semibold">{r.profiles?.full_name || "—"}</span><span className="text-xs text-slate-500">{r.profiles?.email}</span></td>
                    <td className="px-4 py-3">{r.portal_mock_tests?.title ?? r.practice_sets?.title ?? "—"}<span className="block text-xs capitalize text-slate-500">{r.kind}</span></td>
                    <td className="px-4 py-3 text-slate-600">{r.submitted_at ? new Date(r.submitted_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "—"}</td>
                    {pending ? (
                      <td colSpan={2} className="px-4 py-3 text-center"><span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-800">Needs marking</span></td>
                    ) : (<>
                    <td className="px-4 py-3 text-center"><span className="inline-flex min-w-12 justify-center rounded-full bg-emerald-50 px-2.5 py-1 font-bold text-emerald-700">{total ? `${correct}/${total}` : "—"}</span></td>
                    <td className="px-4 py-3 text-center"><span className="inline-flex min-w-10 justify-center rounded-full bg-rose-50 px-2.5 py-1 font-bold text-rose-700">{total ? total - correct : "—"}</span></td>
                    </>)}
                    <td className="px-4 py-3 text-center font-semibold">{bands || "—"}</td>
                    <td className="px-4 py-3 text-right">{teacherMarked
                      ? <Link href={`/admin/mock-test/results/${r.id}`} className={`inline-flex min-h-9 items-center rounded-full px-4 text-sm font-semibold ${pending ? "bg-indigo-600 text-white hover:bg-indigo-700" : "border border-slate-300 hover:border-indigo-400 hover:text-indigo-700"}`}>{pending ? "Mark now" : "Edit marks"}</Link>
                      : <Link href={`/mock-test/results/${r.id}`} className="inline-flex min-h-9 items-center rounded-full border border-slate-300 px-3 text-sm font-semibold hover:border-indigo-400 hover:text-indigo-700">View answers</Link>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex justify-center gap-2" aria-label="Pages">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => <Link key={p} href={`?page=${p}`} className={`flex h-9 min-w-9 items-center justify-center rounded-lg font-semibold ${p === page ? "bg-slate-900 text-white" : "bg-white"}`}>{p}</Link>)}
        </nav>
      )}
    </>
  );
}
