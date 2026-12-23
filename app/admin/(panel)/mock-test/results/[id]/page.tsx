import { KeepForm } from "@/components/ui/keep-form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MockAdminTabs } from "@/components/admin/mock-admin-tabs";
import { markAttempt } from "@/app/admin/marking-actions";
import { requireTeacher } from "@/lib/auth/session";
import { countWords, PART_LABEL, SKILL_LABEL, type Paper } from "@/lib/portal/paper";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mark a test | Admin" };

type Attempt = { id: string; answers: Record<string, string | string[]>; results: Record<string, boolean> | null; teacher_keys: Record<string, string> | null;
  writing: Record<string, string> | null; teacher_comments: Record<string, string> | null; writing_band: number | null; speaking_band: number | null;
  marked_at: string | null; submitted_at: string | null; profiles: { full_name: string | null; email: string | null } | null };

/** A teacher marks each answer right or wrong, and may write the correct answer. */
export default async function MarkAttempt(
  props: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { supabase } = await requireTeacher(`/admin/mock-test/results/${params.id}`);
  const [{ data: a }, { data: paperData }] = await Promise.all([
    supabase.from("portal_attempts").select("id, answers, results, teacher_keys, marked_at, submitted_at, writing, teacher_comments, writing_band, speaking_band, profiles(full_name, email)").eq("id", params.id).eq("status", "submitted").maybeSingle<Attempt>(),
    supabase.rpc("portal_attempt_paper", { p_attempt: params.id }),
  ]);
  if (!a || !paperData) notFound();
  const paper = paperData as Paper;
  const sets = paper.sets.filter((s) => s.skill === "listening" || s.skill === "reading");
  const writingSets = paper.sets.filter((s) => s.skill === "writing");
  const speakingSets = paper.sets.filter((s) => s.skill === "speaking");
  // Speaking recordings are private: short-lived links for the teacher.
  const recPaths = Object.entries(a.writing ?? {}).filter(([k, v]) => k.startsWith("rec:") && v).map(([, v]) => v);
  const signed = new Map<string, string>();
  if (recPaths.length) {
    const { data } = await supabase.storage.from("speaking").createSignedUrls(recPaths, 3600);
    for (const d of data ?? []) if (d.signedUrl && d.path) signed.set(d.path, d.signedUrl);
  }
  const rec = (id: string) => { const p = a.writing?.[`rec:${id}`]; return p ? signed.get(p) ?? null : null; };
  const BANDS = Array.from({ length: 19 }, (_, i) => (i * 0.5).toFixed(1)).reverse();
  const show = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(", ") : v ?? "").trim();

  return (
    <>
      <MockAdminTabs />
      <Link href="/admin/mock-test/results" className="text-sm font-semibold text-primary">← Results</Link>
      <div className="mb-6 mt-2">
        <h1 className="text-2xl font-bold">Mark: {paper.mock?.title ?? sets[0]?.title}</h1>
        <p className="text-sm text-slate-600">{a.profiles?.full_name || a.profiles?.email} · submitted {a.submitted_at ? new Date(a.submitted_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }) : ""}
          {a.marked_at && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Marked</span>}</p>
        <p className="mt-2 text-sm text-slate-600">{sets.length > 0 ? <>For each answer choose <b className="text-emerald-700">✓ Right</b> or <b className="text-rose-700">✗ Wrong</b>. Writing the correct answer is optional — the student sees it after you save.</> : "Read the student's work, give the band and (optionally) a comment, then save."}</p>
      </div>
      {searchParams.error && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-rose-800">Could not save the marks. Please try again.</p>}

      <KeepForm action={markAttempt} className="space-y-6">
        <input type="hidden" name="attempt" value={a.id} />
        {sets.map((s) => (
          <section key={s.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <h2 className="border-b border-slate-100 bg-slate-50 px-4 py-3 font-bold">{SKILL_LABEL[s.skill]} · {PART_LABEL[s.skill]} {s.part}{s.title && !/^(part|section|passage|task)\s*\d+$/i.test(s.title.trim()) ? ` · ${s.title}` : ""}</h2>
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
        {(writingSets.length > 0 || speakingSets.length > 0) && <input type="hidden" name="has_review" value="1" />}
        {writingSets.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-orange-50 px-4 py-3">
              <h2 className="flex-1 font-bold">Writing</h2>
              <label className="flex items-center gap-2 text-sm font-semibold">Writing band
                <select name="writing_band" defaultValue={a.writing_band != null ? Number(a.writing_band).toFixed(1) : ""} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3">
                  <option value="">—</option>{BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
            </div>
            {writingSets.map((s) => {
              const essay = a.writing?.[s.id] ?? "";
              const words = countWords(essay);
              return (
                <div key={s.id} className="grid gap-4 border-b border-slate-100 p-4 last:border-0 lg:grid-cols-[1fr_20rem]">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-orange-700">{PART_LABEL.writing} {s.part}</p>
                    {s.prompt && <div className="rich-content mt-1 line-clamp-3 text-sm text-slate-600" dangerouslySetInnerHTML={{ __html: s.prompt }} />}
                    <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 leading-7">{essay || <span className="italic text-slate-400">Nothing written.</span>}</p>
                    <p className={`mt-1 text-sm font-semibold ${s.min_words && words < s.min_words ? "text-amber-700" : "text-slate-500"}`}>{words} words{s.min_words ? ` (minimum ${s.min_words})` : ""}</p>
                  </div>
                  <label className="text-sm font-semibold">Comment for the student (optional)
                    <textarea name={`c_${s.id}`} defaultValue={a.teacher_comments?.[s.id] ?? ""} rows={8} placeholder="Task response, coherence, vocabulary, grammar…"
                      className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" />
                  </label>
                </div>
              );
            })}
          </section>
        )}
        {speakingSets.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-pink-50 px-4 py-3">
              <h2 className="flex-1 font-bold">Speaking</h2>
              <label className="flex items-center gap-2 text-sm font-semibold">Speaking band
                <select name="speaking_band" defaultValue={a.speaking_band != null ? Number(a.speaking_band).toFixed(1) : ""} className="min-h-10 rounded-xl border border-slate-300 bg-white px-3">
                  <option value="">—</option>{BANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </label>
            </div>
            {speakingSets.map((s) => (
              <div key={s.id} className="grid gap-4 border-b border-slate-100 p-4 last:border-0 lg:grid-cols-[1fr_20rem]">
                <div className="min-w-0 space-y-3">
                  <p className="text-sm font-bold text-pink-700">{PART_LABEL.speaking} {s.part}</p>
                  {s.prompt && (
                    <div className="rounded-xl bg-slate-50 p-3">
                      <div className="rich-content text-sm text-slate-600" dangerouslySetInnerHTML={{ __html: s.prompt }} />
                      {rec(s.id) ? <audio src={rec(s.id)!} controls preload="none" className="mt-2 w-full" /> : <p className="mt-2 text-sm italic text-slate-400">No recording.</p>}
                    </div>
                  )}
                  {s.questions.map((q) => (
                    <div key={q.id} className="rounded-xl border border-slate-100 p-3">
                      <p className="text-sm"><b className="mr-1">{q.number}.</b>{q.prompt}</p>
                      {rec(q.id) ? <audio src={rec(q.id)!} controls preload="none" className="mt-2 w-full" /> : <p className="mt-1 text-sm italic text-slate-400">No recording.</p>}
                    </div>
                  ))}
                </div>
                <label className="text-sm font-semibold">Comment for the student (optional)
                  <textarea name={`c_${s.id}`} defaultValue={a.teacher_comments?.[s.id] ?? ""} rows={8} placeholder="Fluency, vocabulary, grammar, pronunciation…"
                    className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" />
                </label>
              </div>
            ))}
          </section>
        )}
        <div className="sticky bottom-3 flex justify-end">
          <button className="inline-flex min-h-12 items-center rounded-full bg-emerald-600 px-8 font-semibold text-white shadow-lg hover:bg-emerald-700">Save marks</button>
        </div>
      </KeepForm>
    </>
  );
}
