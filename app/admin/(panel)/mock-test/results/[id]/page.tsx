import Link from "next/link";
import { notFound } from "next/navigation";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { markAttempt } from "@/app/admin/marking-actions";
import { requireTeacher } from "@/lib/auth/session";
import { PART_LABEL, SKILL_LABEL, type Paper } from "@/lib/portal/paper";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mark a test | Admin" };

type Attempt = { id: string; answers: Record<string, string | string[]>; results: Record<string, boolean> | null; teacher_keys: Record<string, string> | null;
  marked_at: string | null; submitted_at: string | null; profiles: { full_name: string | null; email: string | null } | null };

/** A teacher marks each answer right or wrong, and may write the correct answer. */
export default async function MarkAttempt({ params, searchParams }: { params: { id: string }; searchParams: { error?: string } }) {
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireTeacher(`/admin/mock-test/results/${params.id}`);
  const [{ data: a }, { data: paperData }] = await Promise.all([
    supabase.from("portal_attempts").select("id, answers, results, teacher_keys, marked_at, submitted_at, profiles(full_name, email)").eq("id", params.id).eq("status", "submitted").maybeSingle<Attempt>(),
    supabase.rpc("portal_attempt_paper", { p_attempt: params.id }),
  ]);
  if (!a || !paperData) notFound();
  const paper = paperData as Paper;
  const sets = paper.sets.filter((s) => s.skill === "listening" || s.skill === "reading");
  const show = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(", ") : v ?? "").trim();

  return (
    <>
      <MockAdminTabs />
      <Link href="/admin/mock-test/results" className="text-sm font-semibold text-primary">← Results</Link>
      <div className="mb-6 mt-2">
        <h1 className="text-2xl font-bold">Mark: {paper.mock?.title ?? sets[0]?.title}</h1>
        <p className="text-sm text-slate-600">{a.profiles?.full_name || a.profiles?.email} · submitted {a.submitted_at ? new Date(a.submitted_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }) : ""}
          {a.marked_at && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Marked</span>}</p>
        <p className="mt-2 text-sm text-slate-600">For each answer choose <b className="text-emerald-700">✓ Right</b> or <b className="text-rose-700">✗ Wrong</b>. Writing the correct answer is optional — the student sees it after you save.</p>
      </div>
      {searchParams.error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-rose-800">Could not save the marks. Please try again.</p>}

      <form action={markAttempt} className="space-y-6">
        <input type="hidden" name="attempt" value={a.id} />
        {sets.map((s) => (
          <section key={s.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <h2 className="border-b border-slate-100 bg-slate-50 px-4 py-3 font-bold">{SKILL_LABEL[s.skill]} · {PART_LABEL[s.skill]} {s.part}{s.title ? ` · ${s.title}` : ""}</h2>
            <ul className="divide-y divide-slate-100">
              {s.questions.filter((q) => q.type !== "speaking_question").map((q) => {
                const given = show(a.answers?.[q.id]);
                const prev = a.results?.[q.id];
                return (
                  <li key={q.id} className="grid gap-3 p-4 md:grid-cols-[2.5rem_1fr_11rem_14rem] md:items-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">{q.number}</span>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm text-slate-600">{q.prompt}</p>
                      <p className="mt-1 font-semibold">{given ? <>Student: <span className="text-indigo-800">{given}</span></> : <span className="italic text-slate-400">Not answered</span>}</p>
                    </div>
                    <div className="flex gap-1.5" role="radiogroup" aria-label={`Question ${q.number}`}>
                      <label className="flex-1 cursor-pointer">
                        <input type="radio" name={`m_${q.id}`} value="1" defaultChecked={prev === true} className="peer sr-only" />
                        <span className="flex min-h-10 items-center justify-center rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-500 peer-checked:border-emerald-500 peer-checked:bg-emerald-50 peer-checked:text-emerald-700">✓ Right</span>
                      </label>
                      <label className="flex-1 cursor-pointer">
                        <input type="radio" name={`m_${q.id}`} value="0" defaultChecked={prev === false || (prev === undefined && !given)} className="peer sr-only" />
                        <span className="flex min-h-10 items-center justify-center rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-500 peer-checked:border-rose-500 peer-checked:bg-rose-50 peer-checked:text-rose-700">✗ Wrong</span>
                      </label>
                    </div>
                    <input name={`k_${q.id}`} defaultValue={a.teacher_keys?.[q.id] ?? ""} placeholder="Correct answer (optional)" aria-label={`Correct answer for question ${q.number}`}
                      className="min-h-10 rounded-xl border border-slate-300 px-3 text-sm" />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <div className="sticky bottom-3 flex justify-end">
          <button className="inline-flex min-h-12 items-center rounded-full bg-emerald-600 px-8 font-semibold text-white shadow-lg hover:bg-emerald-700">Save marks</button>
        </div>
      </form>
    </>
  );
}
