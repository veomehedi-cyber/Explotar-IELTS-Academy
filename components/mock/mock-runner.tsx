"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type Question = {
  id: string;
  position: number;
  type: "multiple_choice" | "true_false_not_given" | "short_answer";
  context: string | null;
  prompt: string;
  options: { id: string; label: string }[] | null;
};
type Attempt = { id: string; answers: Record<string, string>; status: string; score: number | null; total: number | null };

const TFNG = [
  { id: "True", label: "True" },
  { id: "False", label: "False" },
  { id: "Not Given", label: "Not Given" },
];

export function MockRunner({ testId, userId, minutes, questions, attempt }: { testId: string; userId: string; minutes: number; questions: Question[]; attempt: Attempt | null }) {
  const [current, setCurrent] = useState<Attempt | null>(attempt && attempt.status === "in_progress" ? attempt : null);
  const [result, setResult] = useState<{ score: number; total: number } | null>(
    attempt && attempt.status === "submitted" && attempt.score != null ? { score: attempt.score, total: attempt.total ?? questions.length } : null
  );
  const [answers, setAnswers] = useState<Record<string, string>>(current?.answers ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const submitRef = useRef<() => void>(() => {});

  async function start() {
    setBusy(true);
    setError("");
    const { data, error: e } = await createClient().from("mock_attempts").insert({ test_id: testId, user_id: userId, answers: {} }).select("id, answers, status, score, total").single();
    setBusy(false);
    if (e || !data) return setError(e?.message ?? "Could not start the test.");
    setAnswers({});
    setSecondsLeft(minutes * 60);
    setResult(null);
    setCurrent(data as Attempt);
  }

  // Saves run one after another, so an older save can never land after a newer one
  // (or after the final save on submit) and overwrite the student's latest answers.
  const saveQueue = useRef<Promise<unknown>>(Promise.resolve());
  function save(next: Record<string, string>) {
    if (!current) return;
    const id = current.id;
    saveQueue.current = saveQueue.current
      .catch(() => undefined)
      .then(() => createClient().from("mock_attempts").update({ answers: next }).eq("id", id));
  }

  function setAnswer(id: string, value: string) {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    void save(next);
  }

  async function submit() {
    if (!current || busy) return;
    setBusy(true);
    setError("");
    const supabase = createClient();
    await saveQueue.current.catch(() => undefined); // let pending answer saves finish first
    const saved = await supabase.from("mock_attempts").update({ answers }).eq("id", current.id);
    if (saved.error) {
      setBusy(false);
      return setError(saved.error.message);
    }
    const { data, error: e } = await supabase.rpc("submit_mock_attempt", { p_attempt_id: current.id });
    setBusy(false);
    if (e) return setError(e.message);
    const row = data as { score: number; total: number };
    setResult({ score: row.score, total: row.total });
    setCurrent(null);
  }
  submitRef.current = () => void submit();

  useEffect(() => {
    if (!current) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [current]);
  useEffect(() => {
    if (current && secondsLeft <= 0) submitRef.current();
  }, [current, secondsLeft]);

  if (result) {
    return (
      <div className="mt-8 rounded-2xl border bg-white p-8 text-center shadow-soft" role="status">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Your score</p>
        <p className="mt-2 text-5xl font-bold">{result.score}<span className="text-2xl text-slate-400"> / {result.total}</span></p>
        <button onClick={start} disabled={busy} className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-white">Try again</button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="mt-8 rounded-2xl border bg-white p-8 text-center shadow-soft">
        <p>{questions.length} questions · {minutes} minutes</p>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
        <button onClick={start} disabled={busy || questions.length === 0} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-white disabled:opacity-60">
          {busy && <Loader2 className="animate-spin" size={18} />} Start test
        </button>
      </div>
    );
  }

  const mm = String(Math.max(0, Math.floor(secondsLeft / 60))).padStart(2, "0");
  const ss = String(Math.max(0, secondsLeft % 60)).padStart(2, "0");
  return (
    <div className="mt-6">
      <div className="sticky top-[76px] z-10 mb-6 flex items-center justify-between rounded-xl border bg-white/95 px-4 py-3 backdrop-blur">
        <span className="text-sm font-semibold">{Object.keys(answers).length}/{questions.length} answered</span>
        <span className="font-mono text-lg font-bold text-primary" aria-label="Time left">{mm}:{ss}</span>
      </div>
      <ol className="space-y-6">
        {questions.map((q) => {
          const opts = q.type === "true_false_not_given" ? TFNG : q.options ?? [];
          return (
            <li key={q.id} className="rounded-2xl border bg-white p-5">
              {q.context && <p className="mb-3 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{q.context}</p>}
              <p className="font-semibold">{q.position}. {q.prompt}</p>
              {q.type === "short_answer" ? (
                <input value={answers[q.id] ?? ""} onChange={(e) => setAnswer(q.id, e.target.value)} aria-label={`Answer ${q.position}`} className="mt-3 w-full rounded-lg border px-3 py-2" />
              ) : (
                <div className="mt-3 space-y-2" role="radiogroup" aria-label={`Question ${q.position}`}>
                  {opts.map((o) => (
                    <label key={o.id} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-rose-50">
                      <input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => setAnswer(q.id, o.id)} />
                      {o.label}
                    </label>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {error && <p role="alert" className="mt-4 text-sm text-rose-700">{error}</p>}
      <button onClick={submit} disabled={busy} className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-white disabled:opacity-60">
        {busy && <Loader2 className="animate-spin" size={18} />} Submit test
      </button>
    </div>
  );
}
