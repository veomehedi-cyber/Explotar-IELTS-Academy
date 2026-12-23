import { T } from "@/components/mock-portal/portal-text";
import { EvidencePassage } from "@/components/mock-portal/evidence-passage";
import type { Evidence } from "@/lib/portal/text-marks";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import { requirePortal } from "@/lib/auth/session";
import { countWords, fmtBand, PART_LABEL, SKILL_LABEL, type Paper, type Skill } from "@/lib/portal/paper";

export const metadata = { title: "Result report" };

type Attempt = { id: string; kind: string; status: string; submitted_at: string | null; answers: Record<string, string | string[]>; writing: Record<string, string>;
  results: Record<string, boolean> | null; listening_correct: number | null; listening_total: number | null; reading_correct: number | null; reading_total: number | null;
  listening_band: number | null; reading_band: number | null; writing_band: number | null; speaking_band: number | null; overall_band: number | null; profile_id: string;
  mock_id: string | null; marked_at: string | null; teacher_keys: Record<string, string> | null; teacher_comments: Record<string, string> | null };

export default async function ResultReport(
  props: { params: Promise<{ id: string }>; searchParams: Promise<{ only?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { supabase } = await requirePortal(`/mock-test/results/${params.id}`);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data: a } = await supabase.from("portal_attempts").select("*").eq("id", params.id).maybeSingle<Attempt>();
  if (!a || a.status !== "submitted") notFound();
  // Tests uploaded as PDF are marked by a teacher: nothing to show until then.
  // Teacher-marked (no answer key): results stay empty until a teacher marks them.
  const manual = a.results === null || Boolean(a.marked_at);
  if (a.results === null) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-10 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl" aria-hidden>⏳</span>
        <h1 className="text-2xl font-bold"><T>Submitted — waiting for your teacher</T></h1>
        <p className="text-slate-600"><T>Your answers have been sent. A teacher will check them, and your result (how many are right and wrong) will appear here.</T></p>
        <Link href="/mock-test/results" className="inline-flex min-h-11 items-center rounded-full bg-indigo-950 px-6 font-semibold text-white"><T>My results</T></Link>
      </div>
    );
  }
  // The paper RPC is for the owner; it gives sets and questions (no answers). Keys come from portal_result.
  const [{ data: paperData }, { data: res }] = await Promise.all([
    supabase.rpc("portal_attempt_paper", { p_attempt: params.id }),
    supabase.rpc("portal_result", { p_attempt: params.id }),
  ]);
  const paper = paperData as Paper | null;
  const testKeys = (res as { keys: Record<string, { answers: string[]; explanation: string | null; evidence?: Evidence | null }> | null } | null)?.keys ?? null;
  const keys = manual
    ? Object.fromEntries(Object.entries(a.teacher_keys ?? {}).map(([k, v]) => [k, { answers: [v], explanation: null as string | null }]))
    : testKeys;
  const sets = paper?.sets ?? [];
  const title = paper?.mock?.title ?? sets[0]?.title ?? "Result";
  const show = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(", ") : v) || "";
  const onlyWrong = searchParams.only === "wrong";
  const answered = (v: string | string[] | undefined) => (Array.isArray(v) ? v.length > 0 : Boolean(v && String(v).trim()));
  // Correct / wrong / not answered, per set and overall (Listening + Reading only).
  const tally = (qs: { id: string; type: string }[]) => {
    const marked = qs.filter((q) => q.type !== "speaking_question");
    const correct = marked.filter((q) => a.results?.[q.id]).length;
    const blank = marked.filter((q) => !a.results?.[q.id] && !answered(a.answers?.[q.id])).length;
    return { total: marked.length, correct, blank, wrong: marked.length - correct - blank };
  };
  const markedSets = sets.filter((x) => x.skill === "listening" || x.skill === "reading");
  const overall = tally(markedSets.flatMap((x) => x.questions));

  const cards: { skill: Skill; band: number | null; sub: string }[] = [];
  if (a.listening_total != null) cards.push({ skill: "listening", band: a.listening_band, sub: `${a.listening_correct} of ${a.listening_total} correct` });
  if (a.reading_total != null) cards.push({ skill: "reading", band: a.reading_band, sub: `${a.reading_correct} of ${a.reading_total} correct` });
  if (sets.some((s) => s.skill === "writing")) cards.push({ skill: "writing", band: a.writing_band, sub: a.writing_band == null ? "Waiting for your teacher" : "Scored by your teacher" });
  if (sets.some((s) => s.skill === "speaking")) cards.push({ skill: "speaking", band: a.speaking_band, sub: a.speaking_band == null ? "Waiting for your teacher" : "Scored by your teacher" });
  const tone: Record<Skill, string> = { listening: "from-sky-500 to-blue-600", reading: "from-emerald-500 to-green-600", writing: "from-orange-400 to-orange-600", speaking: "from-pink-500 to-rose-600" };

  return (
    <div className="space-y-5">
      <Link href="/mock-test/results" className="text-sm font-semibold text-primary">← <T>All results</T></Link>
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-slate-500">{a.kind === "mock" ? <T>{"Mock test"}</T> : <T>{"Practice"}</T>} · <T>submitted</T> {a.submitted_at ? new Date(a.submitted_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }) : ""}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.skill} className={`rounded-2xl bg-gradient-to-br ${tone[c.skill]} p-4 text-white`}>
            <p className="text-sm text-white/85"><T>{SKILL_LABEL[c.skill]}</T></p>
            <p className="text-4xl font-bold">{fmtBand(c.band)}</p>
            <p className="text-xs text-white/80">{c.sub}</p>
          </div>
        ))}
        {a.kind === "mock" && cards.length === 4 && (
          <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-violet-800 p-4 text-white">
            <p className="text-sm text-white/85"><T>Overall</T></p>
            <p className="text-4xl font-bold">{fmtBand(a.overall_band)}</p>
            <p className="text-xs text-white/80">{a.overall_band == null ? <T>{"After all 4 skills are scored"}</T> : <T>{"Average of 4 skills"}</T>}</p>
          </div>
        )}
      </div>

      {overall.total > 0 && (
        <section className="flex flex-wrap items-center gap-3 rounded-3xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 font-bold text-emerald-700"><Check size={18} aria-hidden /> {overall.correct} <T>correct</T></span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 font-bold text-rose-700"><X size={18} aria-hidden /> {overall.wrong} <T>wrong</T></span>
          <span className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 font-bold text-slate-600">— {overall.blank} <T>not answered</T></span>
          <span className="ml-auto flex gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold dark:bg-slate-800">
            <Link href="?" className={`rounded-lg px-3 py-1.5 ${!onlyWrong ? "bg-white shadow-sm dark:bg-slate-900" : "text-slate-500"}`}><T>All questions</T></Link>
            <Link href="?only=wrong" className={`rounded-lg px-3 py-1.5 ${onlyWrong ? "bg-white text-rose-700 shadow-sm dark:bg-slate-900" : "text-slate-500"}`}><T>Only my mistakes</T></Link>
          </span>
        </section>
      )}

      {sets.map((s) => (
        <section key={s.id} className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold"><T>{SKILL_LABEL[s.skill]}</T> · <T>{PART_LABEL[s.skill]}</T> {s.part}{s.title && !/^(part|section|passage|task)\s*\d+$/i.test(s.title.trim()) ? ` · ${s.title}` : ""}</h2>
            {(s.skill === "listening" || s.skill === "reading") && (() => { const t = tally(s.questions); return (
              <span className="flex gap-1.5 text-xs font-bold">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">{t.correct} ✓</span>
                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">{t.wrong} ✗</span>
                {t.blank > 0 && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{t.blank} <T>blank</T></span>}
              </span>
            ); })()}
          </div>
          {s.skill === "writing" ? (
            <div className="mt-3">
              <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 leading-7 dark:bg-slate-800">{a.writing?.[s.id] || <T>{"No answer written."}</T>}</p>
              <p className="mt-1 text-sm text-slate-500">{countWords(a.writing?.[s.id] ?? "")} <T>words</T></p>
              {a.teacher_comments?.[s.id] && (
                <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm leading-6 text-orange-950 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-100">
                  <p className="mb-1 font-bold"><T>Teacher&apos;s comment</T></p><p className="whitespace-pre-wrap">{a.teacher_comments[s.id]}</p>
                </div>
              )}
            </div>
          ) : s.skill === "speaking" ? (
            <div className="mt-3">
              <ul className="list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">{s.questions.map((q) => <li key={q.id}>{q.prompt}{a.writing?.[`rec:${q.id}`] ? <>{" "}<T>{"✓ recorded"}</T></> : ""}</li>)}</ul>
              {a.teacher_comments?.[s.id] && (
                <div className="mt-3 rounded-xl border border-pink-200 bg-pink-50 p-4 text-sm leading-6 text-pink-950 dark:border-pink-900 dark:bg-pink-950/30 dark:text-pink-100">
                  <p className="mb-1 font-bold"><T>Teacher&apos;s comment</T></p><p className="whitespace-pre-wrap">{a.teacher_comments[s.id]}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="py-2 pl-2 pr-3">Q</th><th className="py-2 pr-3"><T>Question</T></th><th className="py-2 pr-3"><T>Your answer</T></th><th className="py-2 pr-3"><T>Correct answer</T></th><th className="py-2 pr-2"></th></tr></thead>
                <tbody>
                  {s.questions.filter((q) => q.type !== "speaking_question" && (!onlyWrong || !a.results?.[q.id])).map((q) => {
                    const ok = a.results?.[q.id];
                    const blank = !ok && !answered(a.answers?.[q.id]);
                    return (
                      <tr key={q.id} className={`border-b align-top ${ok ? "border-emerald-100 bg-emerald-50/50 dark:bg-emerald-950/20" : blank ? "border-slate-100 bg-slate-50 dark:bg-slate-800/40" : "border-rose-100 bg-rose-50/60 dark:bg-rose-950/20"}`}>
                        <td className="py-2.5 pl-2 pr-3"><span className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1 text-xs font-bold text-white ${ok ? "bg-emerald-600" : blank ? "bg-slate-400" : "bg-rose-600"}`}>{q.number}</span></td>
                        <td className="max-w-[18rem] py-2.5 pr-3 text-slate-600 dark:text-slate-400"><span className="line-clamp-2">{q.prompt}</span>{testKeys?.[q.id]?.evidence && (s.passage || s.transcript) && <a href={`#ans-${s.id}-${q.number}`} className="text-xs font-semibold text-indigo-700 underline dark:text-indigo-300"><T>See it in the text</T></a>}</td>
                        <td className={`py-2.5 pr-3 font-semibold ${ok ? "text-emerald-700" : blank ? "italic text-slate-400" : "text-rose-700 line-through decoration-rose-300"}`}>{show(a.answers?.[q.id]) || <T>{"Not answered"}</T>}</td>
                        <td className="py-2.5 pr-3 font-semibold text-emerald-700">{keys ? (keys[q.id]?.answers ?? []).join(" / ") : <span className="font-normal text-slate-400"><T>Shown after review</T></span>}
                          {keys?.[q.id]?.explanation && <span className="mt-1 block text-xs font-normal text-slate-500">{keys[q.id].explanation}</span>}</td>
                        <td className="py-2.5 pr-2">{ok ? <Check size={18} className="text-emerald-600" aria-label="Correct" /> : <X size={18} className={blank ? "text-slate-400" : "text-rose-600"} aria-label={blank ? "Not answered" : "Wrong"} />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {(s.skill === "reading" || s.skill === "listening") && (s.passage || s.transcript) && s.questions.some((q) => testKeys?.[q.id]?.evidence) && (
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-700">
              <h3 className="mb-2 font-bold"><T>Where the answers are</T></h3>
              <EvidencePassage setId={s.id} html={(s.passage || s.transcript)!}
                items={s.questions.flatMap((q) => { const e = testKeys?.[q.id]?.evidence; return e ? [{ number: q.number, evidence: e, tone: a.results?.[q.id] ? "ok" as const : "bad" as const }] : []; })} />
            </div>
          )}
        </section>
      ))}
      <p className="text-center text-xs text-slate-500"><T>Bands from your portal · answers marked against the answer key.</T></p>
    </div>
  );
}
