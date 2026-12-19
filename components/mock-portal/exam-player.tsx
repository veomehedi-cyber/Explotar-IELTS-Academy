"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, Flag, Headphones, Loader2, Pause, Play, Send, Volume2 } from "lucide-react";
import { saveAttempt, submitAttempt } from "@/app/mock-test/attempt-actions";
import {
  countWords, PART_LABEL, SKILL_COLOR, SKILL_LABEL, SKILLS,
  type Answers, type Paper, type PaperQuestion, type PaperSet, type Skill,
} from "@/lib/portal/paper";

const stripHtml = (html: string) => html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").trim();
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* ---------------- Audio: uploaded file, or the transcript read aloud ---------------- */

function ListeningAudio({ set, once, storageKey }: { set: PaperSet; once: boolean; storageKey: string }) {
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    try { setPlayed(sessionStorage.getItem(storageKey) === "1"); } catch { /* storage blocked */ }
    return () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); };
  }, [storageKey]);
  const markPlayed = () => { setPlayed(true); try { sessionStorage.setItem(storageKey, "1"); } catch { /* storage blocked */ } };

  if (set.audio_url) {
    if (!once) return <audio ref={audio} src={set.audio_url} controls preload="metadata" className="w-full" />;
    return (
      <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-3 text-sky-900">
        <audio ref={audio} src={set.audio_url} preload="auto" onEnded={() => { setPlaying(false); markPlayed(); }} />
        <button type="button" disabled={played || playing}
          onClick={() => { audio.current?.play(); setPlaying(true); }}
          className="inline-flex min-h-tap items-center gap-2 rounded-full bg-sky-600 px-5 font-semibold text-white disabled:opacity-50">
          <Headphones size={18} aria-hidden /> {playing ? "Playing…" : played ? "Played" : "Play recording"}
        </button>
        <p className="text-sm">The recording plays <b>once</b>, as in the real exam.</p>
      </div>
    );
  }
  if (!set.transcript) return null;

  // No audio file: read the script aloud with the browser's voice.
  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (playing) { synth.cancel(); setPlaying(false); return; }
    const u = new SpeechSynthesisUtterance(stripHtml(set.transcript!));
    u.lang = "en-GB"; u.rate = speed * 0.95;
    const v = synth.getVoices().find((x) => x.lang.startsWith("en-GB")) ?? synth.getVoices().find((x) => x.lang.startsWith("en"));
    if (v) u.voice = v;
    u.onend = () => { setPlaying(false); markPlayed(); };
    synth.cancel(); synth.speak(u); setPlaying(true);
  };
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-sky-50 p-3 text-sky-900">
      <button type="button" onClick={speak} disabled={once && played && !playing}
        className="inline-flex min-h-tap items-center gap-2 rounded-full bg-sky-600 px-5 font-semibold text-white disabled:opacity-50">
        {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />} {playing ? "Stop" : played ? (once ? "Played" : "Play again") : "Play recording"}
      </button>
      {!once && (
        <label className="flex items-center gap-1 text-sm">Speed
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded-lg border border-sky-200 bg-white px-2 py-1">
            {[0.75, 1, 1.25].map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      )}
      <p className="flex items-center gap-1 text-sm"><Volume2 size={15} aria-hidden /> Read aloud by your device{once ? " · plays once" : ""}.</p>
    </div>
  );
}

/* ---------------- One question ---------------- */

const input = "min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800";

function Question({ q, value, onChange }: { q: PaperQuestion; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  const v = typeof value === "string" ? value : "";
  const arr = Array.isArray(value) ? value : [];
  const num = <span className="mr-2 inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-indigo-950 px-1.5 text-sm font-bold text-white">{q.number}</span>;

  if (q.type === "speaking_question") return <p className="leading-7">{num}{q.prompt}</p>;

  if (["blanks", "sentence_completion", "short_answer"].includes(q.type)) {
    const parts = q.prompt.split(/_{3,}/);
    const box = <input value={v} onChange={(e) => onChange(e.target.value)} aria-label={`Question ${q.number}`} className={`${input} mx-1 w-44 max-w-full align-middle`} autoComplete="off" spellCheck={false} />;
    return parts.length > 1
      ? <p className="leading-[2.6]">{num}{parts[0]}{box}{parts.slice(1).join("____")}</p>
      : <div className="space-y-2"><p className="leading-7">{num}{q.prompt}</p><div className="pl-9">{box}</div></div>;
  }

  if (q.type === "tfng" || q.type === "ynng") {
    const opts = q.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 leading-7">{num}{q.prompt}</p>
        <select value={v} onChange={(e) => onChange(e.target.value)} aria-label={`Question ${q.number}`} className={`${input} w-40`}>
          <option value="">Choose</option>
          {opts.map((o) => <option key={o}>{o}</option>)}
        </select>
      </div>
    );
  }

  const options = q.options ?? [];
  if (q.type === "mcq_multiple") {
    return (
      <fieldset>
        <legend className="leading-7">{num}{q.prompt}</legend>
        <div className="mt-2 grid gap-1.5 pl-9">
          {options.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-indigo-700" checked={arr.includes(o.id)}
                onChange={(e) => onChange(e.target.checked ? [...arr, o.id] : arr.filter((x) => x !== o.id))} />
              <span><b className="mr-1">{o.id}</b>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (q.type === "mcq_single") {
    return (
      <fieldset>
        <legend className="leading-7">{num}{q.prompt}</legend>
        <div className="mt-2 grid gap-1.5 pl-9">
          {options.map((o) => (
            <label key={o.id} className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
              <input type="radio" name={q.id} className="mt-1 h-4 w-4 accent-indigo-700" checked={v === o.id} onChange={() => onChange(o.id)} />
              <span><b className="mr-1">{o.id}</b>{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  // matching, headings, map labelling: a dropdown of option ids.
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 leading-7">{num}{q.prompt}</p>
      <select value={v} onChange={(e) => onChange(e.target.value)} aria-label={`Question ${q.number}`} className={`${input} w-28`}>
        <option value="">—</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.id}</option>)}
      </select>
    </div>
  );
}

function OptionList({ qs }: { qs: PaperQuestion[] }) {
  // Matching-type groups show their shared option list once, above the questions.
  const first = qs.find((q) => ["matching", "heading_matching", "map_labelling"].includes(q.type) && q.options?.length);
  if (!first) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800">
      {first.options!.map((o) => <p key={o.id}><b className="mr-2">{o.id}</b>{o.label}</p>)}
    </div>
  );
}

function QuestionList({ qs, answers, setAnswer }: { qs: PaperQuestion[]; answers: Answers; setAnswer: (id: string, v: string | string[]) => void }) {
  const groups: { head: string | null; items: PaperQuestion[] }[] = [];
  for (const q of qs) {
    const last = groups[groups.length - 1];
    if (last && last.head === q.group_instructions) last.items.push(q);
    else groups.push({ head: q.group_instructions, items: [q] });
  }
  return (
    <div className="space-y-6">
      {groups.map((g, i) => (
        <div key={i} className="space-y-4">
          {g.head && <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">{g.head}</p>}
          <OptionList qs={g.items} />
          {g.items.map((q) => <div key={q.id} id={`q-${q.id}`} className="scroll-mt-40"><Question q={q} value={answers[q.id]} onChange={(v) => setAnswer(q.id, v)} /></div>)}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Player ---------------- */

export function ExamPlayer({ paper }: { paper: Paper }) {
  const { attempt, mock } = paper;
  const sections = useMemo(() => SKILLS.map((s) => ({ skill: s, sets: paper.sets.filter((x) => x.skill === s) })).filter((s) => s.sets.length), [paper.sets]);
  const [answers, setAnswers] = useState<Answers>(attempt.answers ?? {});
  const [writing, setWriting] = useState<Record<string, string>>(attempt.writing ?? {});
  const [sec, setSec] = useState(0);
  const [part, setPart] = useState(0);
  const [started, setStarted] = useState(attempt.kind === "practice");
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const [submitting, startSubmit] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  const key = (k: string) => `att:${attempt.id}:${k}`;

  // Restore where the student was (same device).
  useEffect(() => {
    try {
      const s = Number(localStorage.getItem(key("sec")) ?? 0);
      if (s > 0 && s < sections.length) { setSec(s); setStarted(true); }
      if (localStorage.getItem(key("started")) === "1") setStarted(true);
    } catch { /* storage blocked */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { try { localStorage.setItem(key("sec"), String(sec)); } catch { /* storage blocked */ } setPart(0); window.scrollTo({ top: 0 }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sec]);

  const current = sections[sec];
  const timed = Boolean(mock);
  const minutes = current ? (mock ? mock.minutes[current.skill] : current.sets[0].time_limit_minutes ?? 0) : 0;

  // Section clock: the start time is kept per section so a refresh does not reset it.
  const sectionStart = useMemo(() => {
    if (!started || !current) return null;
    try {
      const k = key(`start:${current.skill}`);
      const saved = Number(localStorage.getItem(k));
      if (saved) return saved;
      const t = Date.now();
      localStorage.setItem(k, String(t));
      return t;
    } catch { return Date.now(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, sec]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const elapsed = sectionStart ? Math.max(0, Math.floor((now - sectionStart) / 1000)) : 0;
  const left = timed && minutes ? Math.max(0, minutes * 60 - elapsed) : null;

  // Autosave 1.5 s after the last change.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setSaving("saving");
    const t = setTimeout(async () => {
      const r = await saveAttempt(attempt.id, answers, writing).catch(() => ({ ok: false }));
      setSaving(r.ok ? "saved" : "error");
    }, 1500);
    return () => clearTimeout(t);
  }, [answers, writing, attempt.id]);

  const submitAll = useCallback(() => {
    startSubmit(async () => {
      const r = await submitAttempt(attempt.id, answers, writing);
      if (r?.error) setError(r.error);
      else { try { Object.keys(localStorage).filter((k) => k.startsWith(`att:${attempt.id}:`)).forEach((k) => localStorage.removeItem(k)); } catch { /* storage blocked */ } }
    });
  }, [attempt.id, answers, writing]);

  const next = useCallback(() => {
    if (sec < sections.length - 1) setSec(sec + 1);
    else submitAll();
  }, [sec, sections.length, submitAll]);

  // Time up: move on automatically.
  const fired = useRef<string>("");
  useEffect(() => {
    if (left === 0 && current && fired.current !== current.skill) { fired.current = current.skill; next(); }
  }, [left, current, next]);

  if (!current) return <p className="rounded-2xl bg-white p-8 text-center">This test has no questions yet.</p>;

  const setAnswer = (id: string, v: string | string[]) => setAnswers((a) => ({ ...a, [id]: v }));
  const set = current.sets[Math.min(part, current.sets.length - 1)];
  const sectionQs = current.sets.flatMap((s) => s.questions);
  const answered = sectionQs.filter((q) => { const a = answers[q.id]; return Array.isArray(a) ? a.length > 0 : Boolean(a && a.trim()); }).length;
  const lastSection = sec === sections.length - 1;

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <h1 className="text-2xl font-bold">{mock?.title}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">This is a timed test, like the real computer-delivered IELTS.</p>
        <ul className="mt-5 space-y-2">
          {sections.map((s) => (
            <li key={s.skill} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
              <span className={`h-3 w-3 rounded-full ${SKILL_COLOR[s.skill]}`} aria-hidden />
              <span className="flex-1 font-semibold">{SKILL_LABEL[s.skill]}</span>
              <span className="text-sm text-slate-500">{s.sets.length} {PART_LABEL[s.skill].toLowerCase()}{s.sets.length > 1 ? "s" : ""} · {mock?.minutes[s.skill]} min</span>
            </li>
          ))}
        </ul>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li>Each section has its own timer. When time is up, the test moves on by itself.</li>
          {sections.some((s) => s.skill === "listening") && <li>Use headphones. {mock?.audio_once ? "Each recording plays only once." : ""}</li>}
          <li>Your answers are saved automatically. If you close the page you can resume.</li>
        </ul>
        <button type="button" onClick={() => { setStarted(true); try { localStorage.setItem(key("started"), "1"); } catch { /* storage blocked */ } }}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-indigo-950 px-6 font-semibold text-white hover:bg-indigo-900">
          I&apos;m ready — start the test
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Exam bar */}
      <div className="sticky top-[124px] z-30 flex flex-wrap items-center gap-3 rounded-2xl bg-indigo-950 px-4 py-2.5 text-white shadow-lg lg:top-[136px]">
        <span className={`h-3 w-3 rounded-full ${SKILL_COLOR[current.skill]}`} aria-hidden />
        <p className="min-w-0 flex-1 truncate font-semibold">
          {mock ? `${mock.title} · ` : ""}{SKILL_LABEL[current.skill]}
          {sections.length > 1 && <span className="ml-2 text-sm font-normal text-white/60">Section {sec + 1} of {sections.length}</span>}
        </p>
        {sectionQs.length > 0 && <span className="text-sm text-white/80">{answered}/{sectionQs.length} answered</span>}
        <span className="text-xs text-white/60" aria-live="polite">{saving === "saving" ? "Saving…" : saving === "saved" ? "Saved" : saving === "error" ? "Not saved — check internet" : ""}</span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-lg font-bold tabular-nums ${left !== null && left < 300 ? "bg-rose-500" : "bg-white/10"}`}>
          <Clock size={16} aria-hidden />{left !== null ? mmss(left) : mmss(elapsed)}
        </span>
      </div>

      {current.sets.length > 1 && (
        <div className="flex gap-2 overflow-x-auto" role="tablist">
          {current.sets.map((s, i) => (
            <button key={s.id} type="button" role="tab" aria-selected={i === part} onClick={() => setPart(i)}
              className={`inline-flex min-h-tap shrink-0 items-center rounded-full px-4 text-sm font-semibold ${i === part ? "bg-indigo-950 text-white" : "bg-white text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"}`}>
              {PART_LABEL[current.skill]} {s.part}
            </button>
          ))}
        </div>
      )}

      {error && <p role="alert" className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-rose-800"><AlertTriangle size={18} aria-hidden /> {error}</p>}

      {/* Section body */}
      <div className={`grid gap-4 ${current.skill === "reading" ? "lg:grid-cols-2" : ""}`}>
        {current.skill === "reading" && (
          <article className="max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 leading-8 dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-[200px]">
            <h2 className="text-xl font-bold">{set.title}</h2>
            {set.passage && <div className="rich-content mt-3" dangerouslySetInnerHTML={{ __html: set.passage }} />}
          </article>
        )}

        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          {current.skill !== "reading" && <h2 className="text-xl font-bold">{PART_LABEL[current.skill]} {set.part}{set.title ? ` · ${set.title}` : ""}</h2>}
          {set.instructions && <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{set.instructions}</p>}
          {current.skill === "listening" && <ListeningAudio set={set} once={Boolean(mock?.audio_once)} storageKey={key(`played:${set.id}`)} />}

          {(current.skill === "writing" || current.skill === "speaking") && set.prompt && (
            <div className="rich-content rounded-xl bg-slate-50 p-4 leading-7 dark:bg-slate-800" dangerouslySetInnerHTML={{ __html: set.prompt }} />
          )}
          {set.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={set.image_url} alt={`${PART_LABEL[current.skill]} ${set.part} chart or diagram`} className="max-h-[420px] w-auto rounded-xl border border-slate-200 bg-white" />
          )}

          {current.skill === "writing" ? (
            <div>
              <textarea value={writing[set.id] ?? ""} onChange={(e) => setWriting((w) => ({ ...w, [set.id]: e.target.value }))}
                rows={16} spellCheck={false} aria-label={`Your answer for ${PART_LABEL.writing} ${set.part}`}
                className="w-full rounded-xl border border-slate-300 p-4 text-base leading-7 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800" />
              <p className={`mt-1 text-sm font-semibold ${set.min_words && countWords(writing[set.id] ?? "") < set.min_words ? "text-amber-600" : "text-emerald-600"}`}>
                {countWords(writing[set.id] ?? "")} words{set.min_words ? ` · at least ${set.min_words}` : ""}{set.word_range ? ` · ${set.word_range}` : ""}
              </p>
            </div>
          ) : (
            <QuestionList qs={set.questions} answers={answers} setAnswer={setAnswer} />
          )}
          {current.skill === "speaking" && (
            <p className="rounded-xl bg-pink-50 p-3 text-sm text-pink-900">Practise answering aloud. Your teacher takes the Speaking test live and gives your band.</p>
          )}
        </section>
      </div>

      {/* Question palette + navigation */}
      <div className="sticky bottom-[64px] z-30 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:bottom-3">
        <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {set.questions.filter((q) => q.type !== "speaking_question").map((q) => {
            const a = answers[q.id];
            const done = Array.isArray(a) ? a.length > 0 : Boolean(a && String(a).trim());
            return (
              <a key={q.id} href={`#q-${q.id}`} className={`flex h-8 min-w-8 shrink-0 items-center justify-center rounded-md px-1 text-xs font-bold ${done ? "bg-indigo-950 text-white" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>{q.number}</a>
            );
          })}
        </div>
        {part > 0 && <button type="button" onClick={() => setPart(part - 1)} className="inline-flex min-h-tap items-center gap-1 rounded-full border border-slate-300 px-4 text-sm font-semibold"><ChevronLeft size={16} /> Back</button>}
        {part < current.sets.length - 1 ? (
          <button type="button" onClick={() => setPart(part + 1)} className="inline-flex min-h-tap items-center gap-1 rounded-full bg-indigo-950 px-5 text-sm font-semibold text-white">Next {PART_LABEL[current.skill].toLowerCase()} <ChevronRight size={16} /></button>
        ) : (
          <button type="button" disabled={submitting}
            onClick={() => { if (confirm(lastSection ? "Submit the test now?" : `Finish ${SKILL_LABEL[current.skill]} and go to the next section? You cannot come back.`)) next(); }}
            className="inline-flex min-h-tap items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : lastSection ? <Send size={16} /> : <Flag size={16} />}
            {lastSection ? "Submit" : "Finish section"}
          </button>
        )}
      </div>
      {submitting && <p className="flex items-center justify-center gap-2 text-sm text-slate-500"><CheckCircle2 size={16} /> Marking your answers…</p>}
    </div>
  );
}
