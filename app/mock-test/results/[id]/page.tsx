import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import { requirePortal } from "@/lib/auth/session";
import { countWords, fmtBand, PART_LABEL, SKILL_LABEL, type Paper, type Skill } from "@/lib/portal/paper";

export const metadata = { title: "Result report" };

type Attempt = { id: string; kind: string; status: string; submitted_at: string | null; answers: Record<string, string | string[]>; writing: Record<string, string>;
  results: Record<string, boolean> | null; listening_correct: number | null; listening_total: number | null; reading_correct: number | null; reading_total: number | null;
  listening_band: number | null; reading_band: number | null; writing_band: number | null; speaking_band: number | null; overall_band: number | null; profile_id: string };

export default async function ResultReport({ params }: { params: { id: string } }) {
  const { supabase } = await requirePortal(`/mock-test/results/${params.id}`);
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) notFound();
  const { data: a } = await supabase.from("portal_attempts").select("*").eq("id", params.id).maybeSingle<Attempt>();
  if (!a || a.status !== "submitted") notFound();
  // The paper RPC is for the owner; it gives sets and questions (no answers). Keys come from portal_result.
  const [{ data: paperData }, { data: res }] = await Promise.all([
    supabase.rpc("portal_attempt_paper", { p_attempt: params.id }),
    supabase.rpc("portal_result", { p_attempt: params.id }),
  ]);
  const paper = paperData as Paper | null;
  const keys = (res as { keys: Record<string, { answers: string[]; explanation: string | null }> | null } | null)?.keys ?? null;
  const sets = paper?.sets ?? [];
  const title = paper?.mock?.title ?? sets[0]?.title ?? "Result";
  const show = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(", ") : v) || "—";

  const cards: { skill: Skill; band: number | null; sub: string }[] = [];
  if (a.listening_total != null) cards.push({ skill: "listening", band: a.listening_band, sub: `${a.listening_correct} of ${a.listening_total} correct` });
  if (a.reading_total != null) cards.push({ skill: "reading", band: a.reading_band, sub: `${a.reading_correct} of ${a.reading_total} correct` });
  if (sets.some((s) => s.skill === "writing")) cards.push({ skill: "writing", band: a.writing_band, sub: a.writing_band == null ? "Waiting for your teacher" : "Scored by your teacher" });
  if (sets.some((s) => s.skill === "speaking")) cards.push({ skill: "speaking", band: a.speaking_band, sub: a.speaking_band == null ? "Taken live by your teacher" : "Scored by your teacher" });
  const tone: Record<Skill, string> = { listening: "from-sky-500 to-blue-600", reading: "from-emerald-500 to-green-600", writing: "from-orange-400 to-orange-600", speaking: "from-pink-500 to-rose-600" };

  return (
    <div className="space-y-5">
      <Link href="/mock-test/results" className="text-sm font-semibold text-primary">← All results</Link>
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="text-slate-500">{a.kind === "mock" ? "Mock test" : "Practice"} · submitted {a.submitted_at ? new Date(a.submitted_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" }) : ""}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.skill} className={`rounded-2xl bg-gradient-to-br ${tone[c.skill]} p-4 text-white`}>
            <p className="text-sm text-white/85">{SKILL_LABEL[c.skill]}</p>
            <p className="text-4xl font-bold">{fmtBand(c.band)}</p>
            <p className="text-xs text-white/80">{c.sub}</p>
          </div>
        ))}
        {a.kind === "mock" && cards.length === 4 && (
          <div className="rounded-2xl bg-gradient-to-br from-indigo-950 to-violet-800 p-4 text-white">
            <p className="text-sm text-white/85">Overall</p>
            <p className="text-4xl font-bold">{fmtBand(a.overall_band)}</p>
            <p className="text-xs text-white/80">{a.overall_band == null ? "After all 4 skills are scored" : "Average of 4 skills"}</p>
          </div>
        )}
      </div>

      {sets.map((s) => (
        <section key={s.id} className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">{SKILL_LABEL[s.skill]} · {PART_LABEL[s.skill]} {s.part}{s.title ? ` · ${s.title}` : ""}</h2>
          {s.skill === "writing" ? (
            <div className="mt-3">
              <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 leading-7 dark:bg-slate-800">{a.writing?.[s.id] || "No answer written."}</p>
              <p className="mt-1 text-sm text-slate-500">{countWords(a.writing?.[s.id] ?? "")} words</p>
            </div>
          ) : s.skill === "speaking" ? (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700 dark:text-slate-300">{s.questions.map((q) => <li key={q.id}>{q.prompt}</li>)}</ul>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead><tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700"><th className="py-2 pr-3">Q</th><th className="py-2 pr-3">Your answer</th><th className="py-2 pr-3">Correct answer</th><th className="py-2"></th></tr></thead>
                <tbody>
                  {s.questions.filter((q) => q.type !== "speaking_question").map((q) => {
                    const ok = a.results?.[q.id];
                    return (
                      <tr key={q.id} className="border-b border-slate-100 align-top dark:border-slate-800">
                        <td className="py-2 pr-3 font-bold">{q.number}</td>
                        <td className="py-2 pr-3">{show(a.answers?.[q.id])}</td>
                        <td className="py-2 pr-3">{keys ? (keys[q.id]?.answers ?? []).join(" / ") : <span className="text-slate-400">Shown after review</span>}
                          {keys?.[q.id]?.explanation && <span className="mt-1 block text-xs text-slate-500">{keys[q.id].explanation}</span>}</td>
                        <td className="py-2">{ok ? <Check size={18} className="text-emerald-600" aria-label="Correct" /> : <X size={18} className="text-rose-600" aria-label="Wrong" />}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
      <p className="text-center text-xs text-slate-500">Bands from your portal · answers marked against the answer key.</p>
    </div>
  );
}
