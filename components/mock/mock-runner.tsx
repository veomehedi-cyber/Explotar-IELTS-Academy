"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock, LayoutGrid, Loader2, X } from "lucide-react";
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

  // While a test is running: warn before refresh/close, and before leaving with the Back button.
  const activeId = current?.id;
  useEffect(() => {
    if (!activeId) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const onPopState = () => {
      if (window.confirm("Leave the test? Your answers are saved, but the timer keeps running.")) {
        window.removeEventListener("popstate", onPopState);
        window.history.back();
      } else {
        window.history.pushState({ mockGuard: true }, "");
      }
    };
    window.history.pushState({ mockGuard: true }, "");
    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
    };
  }, [activeId]);

  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => {
    if (!navOpen) return;
    document.body.classList.add("scroll-locked");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("scroll-locked");
      window.removeEventListener("keydown", onKey);
    };
  }, [navOpen]);

  function jumpTo(position: number) {
    setNavOpen(false);
    requestAnimationFrame(() => document.getElementById(`q-${position}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function confirmSubmit() {
    const left = questions.length - questions.filter((q) => answers[q.id]?.trim()).length;
    if (left > 0 && !window.confirm(`${left} question${left === 1 ? " is" : "s are"} not answered. Submit anyway?`)) return;
    setNavOpen(false);
    void submit();
  }

  if (result) {
    return (
      <div className="mt-8 rounded-2xl border bg-white p-6 text-center shadow-soft sm:p-8" role="status">
        <p className="text-sm font-bold uppercase tracking-wide text-primary">Your score</p>
        <p className="mt-2 text-5xl font-bold">{result.score}<span className="text-2xl text-slate-400"> / {result.total}</span></p>
        <button onClick={start} disabled={busy} className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 font-semibold text-white sm:w-auto">Try again</button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="mt-8 rounded-2xl border bg-white p-6 text-center shadow-soft sm:p-8">
        <p className="text-lg">{questions.length} questions · {minutes} minutes</p>
        <p className="mt-2 text-sm text-slate-600">Your answers save automatically as you go.</p>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
        <button onClick={start} disabled={busy || questions.length === 0} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white disabled:opacity-60 sm:w-auto">
          {busy && <Loader2 className="animate-spin" size={18} />} Start test
        </button>
      </div>
    );
  }

  const mm = String(Math.max(0, Math.floor(secondsLeft / 60))).padStart(2, "0");
  const ss = String(Math.max(0, secondsLeft % 60)).padStart(2, "0");
  const answeredCount = questions.filter((q) => answers[q.id]?.trim()).length;
  const lowTime = secondsLeft <= 60;

  return (
    <div className="mt-4">
      {/* Compact timer bar: pinned to the very top on phones (over the site header), below the header on desktop. */}
      <div className="sticky top-0 z-[60] -mx-4 border-b border-slate-200 bg-white/95 px-4 pt-safe-t backdrop-blur sm:mx-0 sm:rounded-xl sm:border lg:top-[76px] lg:z-40">
        <div className="flex h-14 items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 font-mono text-xl font-bold tabular-nums ${lowTime ? "text-rose-700" : "text-slate-900"}`} role="timer" aria-label={`Time left ${mm} minutes ${ss} seconds`}>
            <Clock size={18} aria-hidden /> {mm}:{ss}
          </span>
          <div className="min-w-0 flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(answeredCount / Math.max(1, questions.length)) * 100}%` }} />
            </div>
            <p className="mt-0.5 text-xs text-slate-600">{answeredCount}/{questions.length} answered</p>
          </div>
          <button type="button" onClick={() => setNavOpen(true)} className="inline-flex min-h-tap items-center gap-1.5 rounded-full border border-slate-300 px-3.5 text-sm font-semibold" aria-haspopup="dialog">
            <LayoutGrid size={16} aria-hidden /> Questions
          </button>
        </div>
      </div>

      <ol className="mt-5 space-y-5">
        {questions.map((q) => {
          const opts = q.type === "true_false_not_given" ? TFNG : q.options ?? [];
          return (
            <li key={q.id} id={`q-${q.position}`} className="scroll-mt-20 rounded-2xl border bg-white p-4 sm:p-6 lg:scroll-mt-40">
              {q.context && <p className="mb-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 leading-8 text-slate-700">{q.context}</p>}
              <p className="text-lg font-semibold leading-8 text-slate-950"><span className="text-primary">{q.position}.</span> {q.prompt}</p>
              {q.type === "short_answer" ? (
                <input
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  aria-label={`Answer ${q.position}`}
                  placeholder="Type your answer"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  className="mt-4 h-12 w-full rounded-xl border border-slate-300 px-4 text-base outline-none focus:border-primary focus:ring-2 focus:ring-rose-100"
                />
              ) : (
                <div className="mt-4 space-y-2.5" role="radiogroup" aria-label={`Question ${q.position}`}>
                  {opts.map((o) => (
                    <label key={o.id} className="flex min-h-[56px] cursor-pointer items-center gap-3 rounded-xl border-2 border-slate-200 px-4 py-3 text-base leading-6 transition active:bg-slate-50 has-[:checked]:border-primary has-[:checked]:bg-rose-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-rose-200">
                      <input type="radio" name={q.id} checked={answers[q.id] === o.id} onChange={() => setAnswer(q.id, o.id)} className="h-5 w-5 shrink-0 accent-[#DC143C]" />
                      <span>{o.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <button onClick={confirmSubmit} disabled={busy} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-8 font-semibold text-white disabled:opacity-60 sm:w-auto">
        {busy && <Loader2 className="animate-spin" size={18} />} Submit test
      </button>
      <div className="h-[env(safe-area-inset-bottom)]" />

      {/* Question navigator: bottom sheet on phones, centered panel on desktop. */}
      {navOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label="Questions">
          <div className="absolute inset-0 bg-slate-950/50" onClick={() => setNavOpen(false)} />
          <div className="relative max-h-[80vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-3xl">
            <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Questions</h2>
              <button type="button" onClick={() => setNavOpen(false)} aria-label="Close" className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-slate-100"><X size={22} aria-hidden /></button>
            </div>
            <p className="text-sm text-slate-600">{answeredCount} of {questions.length} answered. Tap a number to jump to it.</p>
            <div className="mt-4 grid grid-cols-5 gap-2.5">
              {questions.map((q) => {
                const done = !!answers[q.id]?.trim();
                return (
                  <button key={q.id} type="button" onClick={() => jumpTo(q.position)} aria-label={`Question ${q.position}${done ? ", answered" : ", not answered"}`}
                    className={`relative h-12 rounded-xl border-2 text-base font-semibold ${done ? "border-primary bg-rose-50 text-primary" : "border-slate-200 text-slate-700"}`}>
                    {q.position}
                    {done && <CheckCircle2 size={14} aria-hidden className="absolute right-1 top-1" />}
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={confirmSubmit} disabled={busy} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-white disabled:opacity-60">
              {busy && <Loader2 className="animate-spin" size={18} />} Submit test
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
