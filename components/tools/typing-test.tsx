"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { passages } from "@/data/typing-passages";
import { charStates, computeStats, formatClock, type CharState } from "@/lib/typing";

const DURATIONS = [30, 60, 120] as const;
type Status = "idle" | "running" | "done";

const charClass: Record<CharState, string> = {
  correct: "text-emerald-700",
  incorrect: "rounded-sm bg-rose-100 text-primary underline decoration-primary decoration-2",
  current: "rounded-sm bg-slate-900/10 shadow-[inset_0_-2px_0_0_#DC143C]",
  pending: "text-slate-400",
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function TypingTest() {
  const [passageId, setPassageId] = useState<string>(passages[0].id);
  const [duration, setDuration] = useState<number>(60);
  const [status, setStatus] = useState<Status>("idle");
  const [typed, setTyped] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const passage = passages.find((p) => p.id === passageId) ?? passages[0];
  const target = passage.text;

  // Ticks while the test runs. Time is measured from a start timestamp, so it stays accurate
  // even if the browser throttles timers in a background tab.
  useEffect(() => {
    if (status !== "running") return;
    const id = window.setInterval(() => {
      const secs = (Date.now() - startRef.current) / 1000;
      if (secs >= duration) {
        setElapsed(duration);
        setStatus("done");
      } else {
        setElapsed(secs);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [status, duration]);

  function reset(next?: { passageId?: string; duration?: number }) {
    if (next?.passageId) setPassageId(next.passageId);
    if (next?.duration) setDuration(next.duration);
    setStatus("idle");
    setTyped("");
    setElapsed(0);
    inputRef.current?.focus();
  }

  function onChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    if (status === "done") return;
    const value = e.target.value.slice(0, target.length);
    if (status === "idle" && value.length > 0) {
      startRef.current = Date.now();
      setStatus("running");
    }
    setTyped(value);
    if (value.length >= target.length) {
      setElapsed(Math.min((Date.now() - startRef.current) / 1000, duration));
      setStatus("done");
    }
  }

  const states = useMemo(
    () => charStates(target, status === "done" ? typed : typed),
    [target, typed, status]
  );
  const stats = useMemo(() => computeStats(target, typed, elapsed), [target, typed, elapsed]);
  const timeLeft = Math.max(0, duration - elapsed);
  const showLive = status === "done" || elapsed >= 2;
  const finishedEarly = status === "done" && typed.length >= target.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="passage" className="mb-2 block text-sm font-semibold">
            Passage
          </label>
          <select
            id="passage"
            value={passageId}
            onChange={(e) => reset({ passageId: e.target.value })}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-primary"
          >
            {passages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <span className="mb-2 block text-sm font-semibold">Time limit</span>
          <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1" role="group" aria-label="Time limit">
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={duration === d}
                onClick={() => reset({ duration: d })}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  duration === d ? "bg-primary text-white shadow-sm" : "text-slate-600 hover:text-primary"
                }`}
              >
                {d < 60 ? `${d}s` : `${d / 60} min`}
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={() => reset()}
          className="ml-auto inline-flex items-center gap-2 rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:border-primary hover:text-primary"
        >
          <RotateCcw size={16} /> Restart
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Time left" value={formatClock(timeLeft)} />
        <Stat label="WPM" value={showLive ? String(stats.wpm) : "–"} hint="correct words / min" />
        <Stat label="Accuracy" value={status === "idle" ? "–" : `${stats.accuracy}%`} />
        <Stat label="Errors" value={String(stats.incorrect)} hint="characters" />
      </div>

      <div
        onClick={() => inputRef.current?.focus()}
        className={`cursor-text rounded-2xl border bg-white p-6 text-xl leading-9 shadow-sm sm:p-8 sm:text-2xl sm:leading-10 ${
          status === "running" ? "border-primary" : "border-slate-200"
        }`}
        aria-label="Passage to type"
      >
        <p className="select-none font-mono break-words" aria-hidden>
          {Array.from(target).map((ch, i) => (
            <span key={i} className={charClass[states[i]]}>
              {ch}
            </span>
          ))}
        </p>
        <p className="sr-only">{target}</p>
      </div>

      <div>
        <label htmlFor="typing-input" className="mb-2 block text-sm font-semibold">
          {status === "done" ? "Test finished" : "Type here. The timer starts with your first key."}
        </label>
        <textarea
          id="typing-input"
          ref={inputRef}
          value={typed}
          onChange={onChange}
          onPaste={(e) => e.preventDefault()}
          onDrop={(e) => e.preventDefault()}
          readOnly={status === "done"}
          rows={3}
          lang="en"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          placeholder="Start typing the passage above…"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-lg outline-none transition focus:border-primary focus:ring-2 focus:ring-rose-100 read-only:bg-slate-50"
        />
        <p className="mt-2 text-sm text-slate-500">Pasting is turned off. Backspace works, and mistakes stay highlighted in red.</p>
      </div>

      {status === "done" && (
        <section role="status" className="rounded-3xl bg-slate-950 p-7 text-white">
          <p className="text-sm font-semibold uppercase tracking-[.18em] text-rose-300">
            {finishedEarly ? "Passage completed" : "Time is up"}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-4">
            <div>
              <p className="text-5xl font-bold">{stats.wpm}</p>
              <p className="mt-1 text-sm text-slate-300">Net WPM</p>
            </div>
            <div>
              <p className="text-5xl font-bold">{stats.accuracy}%</p>
              <p className="mt-1 text-sm text-slate-300">Accuracy</p>
            </div>
            <div>
              <p className="text-5xl font-bold">{stats.grossWpm}</p>
              <p className="mt-1 text-sm text-slate-300">Gross WPM</p>
            </div>
            <div>
              <p className="text-5xl font-bold">{stats.incorrect}</p>
              <p className="mt-1 text-sm text-slate-300">
                Mistyped of {stats.typed} characters
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 rounded-full bg-primary px-6 py-3 font-semibold text-white hover:bg-rose-700"
          >
            Try again
          </button>
        </section>
      )}
    </div>
  );
}
