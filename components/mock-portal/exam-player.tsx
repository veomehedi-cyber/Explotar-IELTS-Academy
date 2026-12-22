"use client";

import { RowPen, T, useEditMode } from "./portal-text";
import { EditPill } from "./admin-tools";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock, Flag, Focus, Headphones, Loader2, LogOut, Maximize, Minimize, Minus, MoveHorizontal, Pause, Play, Plus, Send, Volume2, X } from "lucide-react";
import { saveAttempt, submitAttempt } from "@/app/mock-test/attempt-actions";
import { AnnotatedPassage } from "./annotated-passage";
import { SayButton, SpeakingRecorder } from "./speaking-recorder";
import {
  countWords, PART_LABEL, SKILL_COLOR, SKILL_LABEL, SKILLS,
  type Answers, type Paper, type PaperQuestion, type PaperSet, type Skill,
} from "@/lib/portal/paper";

const stripHtml = (html: string) => html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").trim();
const isAnswered = (a: string | string[] | undefined) => (Array.isArray(a) ? a.length > 0 : Boolean(a && String(a).trim()));
const qRange = (qs: PaperQuestion[]) => {
  const n = qs.filter((q) => q.type !== "speaking_question").map((q) => q.number);
  return n.length ? (n.length === 1 ? `question ${n[0]}` : `questions ${Math.min(...n)}–${Math.max(...n)}`) : "the questions";
};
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
          <Headphones size={18} aria-hidden /> {playing ? <T>{"Playing…"}</T> : played ? <T>{"Played"}</T> : <T>{"Play recording"}</T>}
        </button>
        <p className="text-sm"><T>The recording plays</T> <b><T>once</T></b><T>, as in the real exam.</T></p>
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
        {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />} {playing ? <T>{"Stop"}</T> : played ? (once ? <T>{"Played"}</T> : <T>{"Play again"}</T>) : <T>{"Play recording"}</T>}
      </button>
      {!once && (
        <label className="flex items-center gap-1 text-sm"><T>Speed</T>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded-lg border border-sky-200 bg-white px-2 py-1">
            {[0.75, 1, 1.25].map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      )}
      <p className="flex items-center gap-1 text-sm"><Volume2 size={15} aria-hidden /> <T>Read aloud by your device</T>{once ? <>{" · "}<T>{"plays once"}</T></> : ""}.</p>
    </div>
  );
}

/* ---------------- One question ---------------- */

/** One selectable option with a letter badge (radio or checkbox look). */
function Choice({ name, letter, label, checked, multi, onChange }: { name: string; letter: string; label: string; checked: boolean; multi?: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className={`group/c flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 transition ${checked ? "border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950" : "border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800"}`}>
      <input type={multi ? "checkbox" : "radio"} name={name} className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition ${checked ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 group-hover/c:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"}`}>{letter}</span>
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center ${multi ? "rounded-md" : "rounded-full"} border-2 ${checked ? "border-indigo-600" : "border-slate-300 dark:border-slate-600"} peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-300`}>
        {checked && <span className={`h-2.5 w-2.5 ${multi ? "rounded-sm" : "rounded-full"} bg-indigo-600`} />}
      </span>
      <span className="leading-6">{label}</span>
    </label>
  );
}

const input = "min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 text-base outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800";

/** Admins (edit mode) change a question and its options right in the test. */
function QuestionPen({ q }: { q: PaperQuestion }) {
  return <RowPen table="set_questions" id={q.id} title={`Edit question ${q.number}`}
    fields={[{ field: "prompt", label: "Question", value: q.prompt, long: true }, ...(q.options ?? []).map((o, i) => ({ field: `option:${i}`, label: `Option ${o.id}`, value: o.label }))]} />;
}

function Question({ q, value, onChange }: { q: PaperQuestion; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  const v = typeof value === "string" ? value : "";
  const arr = Array.isArray(value) ? value : [];
  const num = <span className="mr-2 inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-indigo-950 px-1.5 text-sm font-bold text-white">{q.number}</span>;
  const pen = <QuestionPen q={q} />;

  if (q.type === "speaking_question") return <p className="leading-7">{num}{q.prompt}{pen}</p>;

  if (["blanks", "sentence_completion", "short_answer"].includes(q.type)) {
    const parts = q.prompt.split(/_{3,}/);
    const box = <input value={v} onChange={(e) => onChange(e.target.value)} aria-label={`Question ${q.number}`} className={`${input} mx-1 w-44 max-w-full align-middle`} autoComplete="off" spellCheck={false} />;
    return parts.length > 1
      ? <p className="leading-[2.6]">{num}{parts[0]}{box}{parts.slice(1).join("____")}{pen}</p>
      : <div className="space-y-2"><p className="leading-7">{num}{q.prompt}{pen}</p><div className="pl-9">{box}</div></div>;
  }

  if (q.type === "tfng" || q.type === "ynng") {
    const opts = q.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"];
    return (
      <fieldset>
        <legend className="leading-7">{num}{q.prompt}{pen}</legend>
        <div className="mt-2 grid gap-1 sm:pl-9" role="radiogroup" aria-label={`Question ${q.number}`}>
          {opts.map((o, i) => <Choice key={o} name={q.id} letter={"ABC"[i]} label={o} checked={v === o} onChange={() => onChange(o)} />)}
        </div>
      </fieldset>
    );
  }

  const options = q.options ?? [];
  if (q.type === "mcq_multiple") {
    return (
      <fieldset>
        <legend className="leading-7">{num}{q.prompt}{pen}</legend>
        <div className="mt-2 grid gap-1 sm:pl-9">
          {options.map((o) => <Choice key={o.id} name={q.id} multi letter={o.id} label={o.label} checked={arr.includes(o.id)}
            onChange={(on) => onChange(on ? [...arr, o.id] : arr.filter((x) => x !== o.id))} />)}
        </div>
      </fieldset>
    );
  }
  if (q.type === "mcq_single") {
    return (
      <fieldset>
        <legend className="leading-7">{num}{q.prompt}{pen}</legend>
        <div className="mt-2 grid gap-1 sm:pl-9" role="radiogroup" aria-label={`Question ${q.number}`}>
          {options.map((o) => <Choice key={o.id} name={q.id} letter={o.id} label={o.label} checked={v === o.id} onChange={() => onChange(o.id)} />)}
        </div>
      </fieldset>
    );
  }
  // matching, headings, map labelling: a dropdown of option ids.
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 leading-7">{num}{q.prompt}{pen}</p>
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

/** "Questions 1–7" heading plus the instruction text. */
function GroupHead({ head, items }: { head: string | null; items: PaperQuestion[] }) {
  const nums = items.map((q) => q.number).filter((n) => items[0].type !== "speaking_question");
  const m = head?.match(/^\s*Questions?\s+[\d–\-\s]+[:.]\s*(.*)$/i);
  const text = m ? m[1] : head;
  if (!nums.length && !text) return null;
  const range = nums.length ? (nums.length === 1 ? `Question ${nums[0]}` : `Questions ${Math.min(...nums)}–${Math.max(...nums)}`) : null;
  return (
    <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
      {range && <h3 className="text-xl font-bold text-slate-900 dark:text-white"><T>{range.split(" ")[0]}</T> {range.split(" ")[1]}</h3>}
      {text && <p className="mt-1 text-[0.95rem] leading-6 text-slate-600 dark:text-slate-300">{text}<RowPen table="set_questions" id={items[0].id} title="Edit instructions" fields={[{ field: "group_instructions", label: "Instructions", value: head, long: true }]} /></p>}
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
          <GroupHead head={g.head} items={g.items} />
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
  const edit = useEditMode();
  const [answers, setAnswers] = useState<Answers>(attempt.answers ?? {});
  const [writing, setWriting] = useState<Record<string, string>>(attempt.writing ?? {});
  const [sec, setSec] = useState(0);
  const [part, setPart] = useState(0);
  const [started, setStarted] = useState(attempt.kind === "practice");
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");
  const [submitting, startSubmit] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  // Reading: passage / questions split (percent of width), dragged with the handle.
  const [split, setSplit] = useState(50);
  const splitBox = useRef<HTMLDivElement>(null);
  const qPane = useRef<HTMLDivElement>(null);
  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    const box = splitBox.current?.getBoundingClientRect();
    if (!box) return;
    const move = (ev: PointerEvent) => setSplit(Math.min(70, Math.max(30, ((ev.clientX - box.left) / box.width) * 100)));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const key = (k: string) => `att:${attempt.id}:${k}`;
  // Exam mode is drawn over the whole window (outside the site/portal headers) so the test gets
  // all the space; it has its own text size control, kept per device.
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [fs, setFs] = useState(100);
  useEffect(() => {
    setMounted(true);
    try { const v = Number(localStorage.getItem("exam:text")); if (v >= 80 && v <= 140) setFs(v); } catch { /* storage blocked */ }
  }, []);
  const changeFs = (v: number) => { const n = Math.min(140, Math.max(80, v)); setFs(n); try { localStorage.setItem("exam:text", String(n)); } catch { /* storage blocked */ } };
  const [leaving, setLeaving] = useState(false);
  const [review, setReview] = useState(false);
  // Focus: only the text, the questions and the clock stay on screen (remembered on this device).
  const [focus, setFocus] = useState(false);
  useEffect(() => { try { setFocus(localStorage.getItem("exam:focus") === "1"); } catch { /* storage blocked */ } }, []);
  const toggleFocus = () => { setFocus(!focus); try { localStorage.setItem("exam:focus", focus ? "0" : "1"); } catch { /* storage blocked */ } };
  // Full screen: follows the browser, so pressing Esc updates the button too. Phones without support (iPhone) don't get the button.
  const [canFull, setCanFull] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    setCanFull(Boolean(document.fullscreenEnabled));
    const sync = () => setFull(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => { /* already closed */ });
    };
  }, []);
  const toggleFull = () => {
    const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    p.catch(() => { /* the browser refused: nothing changes */ });
  };
  useEffect(() => {
    if (!started) return;
    const el = document.documentElement; const prev = el.style.overflow;
    el.style.overflow = "hidden";
    return () => { el.style.overflow = prev; };
  }, [started]);

  // Restore where the student was (same device).
  useEffect(() => {
    try {
      const s = Number(localStorage.getItem(key("sec")) ?? 0);
      if (s > 0 && s < sections.length) { setSec(s); setStarted(true); }
      if (localStorage.getItem(key("started")) === "1") setStarted(true);
    } catch { /* storage blocked */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { qPane.current?.scrollTo?.({ top: 0 }); }, [part]);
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

  if (!current) return <p className="rounded-2xl bg-white p-8 text-center"><T>This test has no questions yet.</T></p>;

  const setAnswer = (id: string, v: string | string[]) => setAnswers((a) => ({ ...a, [id]: v }));
  const is = (k: string): boolean => current.skill === k;
  const goTo = (qid: string) => {
    const el = document.getElementById(`q-${qid}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    el?.querySelector<HTMLElement>("input, select, textarea")?.focus({ preventScroll: true });
  };
  const set = current.sets[Math.min(part, current.sets.length - 1)];
  const sectionQs = current.sets.flatMap((s) => s.questions);
  const answered = sectionQs.filter((q) => { const a = answers[q.id]; return Array.isArray(a) ? a.length > 0 : Boolean(a && a.trim()); }).length;
  // Speaking: count recordings (each question, plus the Part 2 cue card).
  const recTargets = (sets: PaperSet[]) => sets.flatMap((x) => [...(x.prompt ? [x.id] : []), ...x.questions.map((q) => q.id)]);
  const recorded = (sets: PaperSet[]) => recTargets(sets).filter((id) => writing[`rec:${id}`]).length;
  const lastSection = sec === sections.length - 1;

  if (!started) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
        <h1 className="text-2xl font-bold">{mock?.title}{mock && <RowPen table="portal_mock_tests" id={mock.id} title="Edit title" fields={[{ field: "title", label: "Test title", value: mock.title }]} />}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400"><T>This is a timed test, like the real computer-delivered IELTS.</T></p>
        <ul className="mt-5 space-y-2">
          {sections.map((s) => (
            <li key={s.skill} className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800">
              <span className={`h-3 w-3 rounded-full ${SKILL_COLOR[s.skill]}`} aria-hidden />
              <span className="flex-1 font-semibold"><T>{SKILL_LABEL[s.skill]}</T></span>
              <span className="text-sm text-slate-500">{s.sets.length} <T>{`${PART_LABEL[s.skill].toLowerCase()}${s.sets.length > 1 ? "s" : ""}`}</T> · {mock?.minutes[s.skill]} <T>min</T></span>
            </li>
          ))}
        </ul>
        <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">
          <li><T>Each section has its own timer. When time is up, the test moves on by itself.</T></li>
          {sections.some((s) => s.skill === "listening") && <li><T>Use headphones.</T> {mock?.audio_once ? <T>{"Each recording plays only once."}</T> : ""}</li>}
          <li><T>Your answers are saved automatically. If you close the page you can resume.</T></li>
        </ul>
        <button type="button" onClick={() => { setStarted(true); try { localStorage.setItem(key("started"), "1"); } catch { /* storage blocked */ } }}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-indigo-950 px-6 font-semibold text-white hover:bg-indigo-900">
          <T>I&apos;m ready — start the test</T>
        </button>
      </div>
    );
  }

  // One recording for the whole Listening section (uploaded once): it plays straight through above all parts.
  const urls = current.skill === "listening" ? Array.from(new Set(current.sets.map((x) => x.audio_url).filter(Boolean))) : [];
  const sharedAudio = urls.length === 1 && current.sets.length > 1 ? urls[0] : null;

  const editHref = mock ? `/mock-test/edit/mock/${mock.id}` : `/mock-test/edit/set/${set.id}`;
  const setPen = <RowPen table="practice_sets" id={set.id} title="Edit title" fields={[{ field: "title", label: "Title", value: set.title }]} />;

  const sectionBody = (
    <section className={`space-y-5 ${is("reading") ? "p-5 lg:p-7" : "mx-auto max-w-4xl p-5 sm:p-8"}`} style={{ zoom: fs / 100 }}>
      {!is("reading") && <h2 className="text-xl font-bold"><T>{PART_LABEL[current.skill]}</T> {set.part}{set.title && !/^(part|section|passage|task)\s*\d+$/i.test(set.title.trim()) ? ` · ${set.title}` : ""}{setPen}</h2>}
      {!is("reading") && edit && <EditPill href={editHref} label="Edit text, questions & answers" />}
      {set.instructions && <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">{set.instructions}<RowPen table="practice_sets" id={set.id} title="Edit instructions" fields={[{ field: "instructions", label: "Instructions", value: set.instructions, long: true }]} /></p>}
      {is("listening") && !sharedAudio && <ListeningAudio set={set} once={Boolean(mock?.audio_once)} storageKey={key(`played:${set.id}`)} />}

      {(is("writing") || is("speaking")) && set.prompt && (
        <div className="rich-content rounded-xl bg-slate-50 p-4 leading-7 dark:bg-slate-800" dangerouslySetInnerHTML={{ __html: set.prompt }} />
      )}
      {set.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={set.image_url} alt={`${PART_LABEL[current.skill]} ${set.part} chart or diagram`} className="max-h-[420px] w-auto rounded-xl border border-slate-200 bg-white" />
      )}

      {is("writing") ? (
        <div>
          <textarea value={writing[set.id] ?? ""} onChange={(e) => setWriting((w) => ({ ...w, [set.id]: e.target.value }))}
            rows={16} spellCheck={false} aria-label={`Your answer for ${PART_LABEL.writing} ${set.part}`}
            className="w-full rounded-xl border border-slate-300 p-4 text-base leading-7 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-slate-600 dark:bg-slate-800" />
          <p className={`mt-1 text-sm font-semibold ${set.min_words && countWords(writing[set.id] ?? "") < set.min_words ? "text-amber-600" : "text-emerald-600"}`}>
            {countWords(writing[set.id] ?? "")} <T>words</T>{set.min_words ? <> · <T>at least</T> {set.min_words}</> : null}{set.word_range ? ` · ${set.word_range}` : ""}
          </p>
        </div>
      ) : (
        is("speaking") ? (
          <div className="space-y-3">
            {set.prompt && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-pink-200 bg-pink-50/60 p-3 dark:border-pink-900 dark:bg-pink-950/30">
                <p className="flex-1 text-sm font-semibold"><T>Talk about the cue card for 1–2 minutes, then stop the recording.</T></p>
                <SpeakingRecorder attemptId={attempt.id} id={set.id} value={writing[`rec:${set.id}`]} maxSeconds={150}
                  onChange={(path) => setWriting((w) => ({ ...w, [`rec:${set.id}`]: path }))} />
              </div>
            )}
            {set.questions.map((q) => (
              <div key={q.id} id={`q-${q.id}`} className="scroll-mt-24 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                {q.group_instructions && <p className="mb-1 text-xs font-bold uppercase tracking-wide text-pink-700">{q.group_instructions}</p>}
                <div className="flex items-start gap-2">
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-indigo-950 px-1.5 text-sm font-bold text-white">{q.number}</span>
                  <p className="flex-1 leading-7">{q.prompt}<QuestionPen q={q} /></p>
                  <SayButton text={q.prompt} />
                </div>
                <div className="mt-2 pl-9">
                  <SpeakingRecorder attemptId={attempt.id} id={q.id} value={writing[`rec:${q.id}`]}
                    onChange={(path) => setWriting((w) => ({ ...w, [`rec:${q.id}`]: path }))} />
                </div>
              </div>
            ))}
          </div>
        ) : <QuestionList qs={set.questions} answers={answers} setAnswer={setAnswer} />
      )}
      {is("speaking") && (
        <p className="rounded-xl bg-pink-50 p-3 text-sm text-pink-900"><T>Record an answer for each question (you can record again). Your teacher listens and gives your band.</T></p>
      )}
    </section>
  );

  const leave = async () => {
    if (!confirm("Exit the test for now? Your answers are saved and you can resume later. The clock keeps running.")) return;
    setLeaving(true);
    const r = await saveAttempt(attempt.id, answers, writing).catch(() => ({ ok: false }));
    if (!r.ok && !confirm("Your latest answers could not be saved (check your internet). Exit anyway?")) { setLeaving(false); return; }
    router.push(mock ? "/mock-test/mock-tests" : "/mock-test/practice");
  };

  const ctl = "inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition lg:flex-none";

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex flex-col bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Exam header */}
      <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 py-1.5 bg-gradient-to-r from-indigo-950 via-indigo-900 to-violet-900 px-3 text-white shadow-md sm:gap-3 sm:px-5">
        <span className={`hidden items-end gap-0.5 ${focus ? "" : "sm:flex"}`} aria-hidden>
          {["bg-sky-400", "bg-emerald-400", "bg-amber-400", "bg-pink-400"].map((c, i) => <span key={c} className={`w-1.5 rounded-sm ${c}`} style={{ height: `${10 + i * 4}px` }} />)}
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-bold sm:text-base">{mock ? mock.title : set.title || <T>{"Practice"}</T>}</p>
          <p className="truncate text-xs text-white/65">
            <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${SKILL_COLOR[current.skill]}`} aria-hidden />
            <T>{SKILL_LABEL[current.skill]}</T>{sections.length > 1 ? <> · <T>Section</T> {sec + 1}/{sections.length}</> : null}
            <span className="ml-2" aria-live="polite">{saving === "saving" ? <>{"· "}<T>{"Saving…"}</T></> : saving === "saved" ? <>{"· "}<T>{"Saved"}</T></> : saving === "error" ? <>{"· "}<T>{"Not saved — check internet"}</T></> : ""}</span>
          </p>
        </div>
        {focus ? null : current.skill === "speaking"
          ? <span className="hidden rounded-full bg-white/10 px-3 py-1 text-sm font-semibold md:inline">{recorded(current.sets)}/{recTargets(current.sets).length} <T>recorded</T></span>
          : sectionQs.length > 0 && <span className="hidden rounded-full bg-white/10 px-3 py-1 text-sm font-semibold md:inline">{answered}/{sectionQs.length} <T>answered</T></span>}
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-base font-bold tabular-nums sm:text-lg ${left !== null && left < 300 ? "animate-pulse bg-rose-500" : "bg-white/10"}`}>
          <Clock size={16} aria-hidden />{left !== null ? mmss(left) : mmss(elapsed)}
        </span>
        <div className={`hidden items-center rounded-full bg-white/10 ${focus ? "" : "sm:flex"}`} role="group" aria-label="Text size">
          <button type="button" onClick={() => changeFs(fs - 10)} disabled={fs <= 80} aria-label="Smaller text" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40"><Minus size={14} /></button>
          <button type="button" onClick={() => changeFs(100)} title="Reset text size" className="min-w-[2.75rem] text-xs font-bold">{fs}%</button>
          <button type="button" onClick={() => changeFs(fs + 10)} disabled={fs >= 140} aria-label="Bigger text" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/15 disabled:opacity-40"><Plus size={14} /></button>
        </div>
        <div className="flex w-full gap-1.5 lg:w-auto" role="group" aria-label="Test controls">
          <button type="button" onClick={toggleFocus} aria-pressed={focus} title={focus ? "Show everything again" : "Hide everything except the test"}
            className={`${ctl} ${focus ? "bg-white text-indigo-950 hover:bg-white/90" : "bg-white/10 hover:bg-white/20"}`}><Focus size={15} aria-hidden /> <T>Focus</T></button>
          {canFull && (
            <button type="button" onClick={toggleFull} aria-pressed={full} title={full ? "Leave full screen (Esc)" : "Fill the whole screen"}
              className={`${ctl} ${full ? "bg-white text-indigo-950 hover:bg-white/90" : "bg-white/10 hover:bg-white/20"}`}>
              {full ? <Minimize size={15} aria-hidden /> : <Maximize size={15} aria-hidden />} <T>Full screen</T></button>
          )}
          <button type="button" onClick={leave} disabled={leaving} title="Exit (answers are saved)" className={`${ctl} bg-rose-600 hover:bg-rose-700 disabled:opacity-60`}>
            {leaving ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <LogOut size={15} aria-hidden />} <T>Exit</T></button>
        </div>
      </header>

      {error && <p role="alert" className="flex shrink-0 items-center gap-2 bg-rose-50 px-4 py-2 text-sm text-rose-800"><AlertTriangle size={16} aria-hidden /> {error}</p>}

      {/* Section body: fills everything between the header and the navigator */}
      {is("reading") ? (
        <main className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto">
          <div className={`shrink-0 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-900 sm:px-6 ${focus ? "hidden" : ""}`}>
            <p className="text-sm font-semibold"><T>Read the text and answer</T> {qRange(set.questions)}
              <span className="hidden font-normal italic text-slate-500 md:inline"> — <T>about 20 minutes, based on Reading Passage</T> {set.part} <T>below.</T></span></p>
          </div>
          <div ref={splitBox} className={`flex flex-col gap-3 p-3 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-0 ${focus ? "lg:p-1.5" : "lg:p-4"}`}>
            <article style={{ flexBasis: `${split}%` }} className="min-w-0 shrink-0 grow-0 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 max-lg:!basis-auto lg:overflow-y-auto">
              <div className="p-5 text-[1.02rem] leading-8 lg:p-8" style={{ zoom: fs / 100 }}>
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400"><T>Reading Passage</T> {set.part}</p>
                <h2 className="mt-1 text-2xl font-bold leading-snug">{set.title}{setPen}</h2>
                {edit && <EditPill href={editHref} label="Edit passage, questions & answers" className="mt-2" />}
                {set.passage && <AnnotatedPassage key={set.id} html={set.passage} storageKey={key(`marks:${set.id}`)} />}
              </div>
            </article>
            <button type="button" aria-label="Drag to resize the passage and questions" onPointerDown={startDrag}
              className="group hidden w-5 shrink-0 cursor-col-resize items-center justify-center lg:flex">
              <span className="flex h-12 w-5 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition group-hover:border-indigo-400 group-hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800">
                <MoveHorizontal size={14} aria-hidden />
              </span>
            </button>
            <div ref={qPane} className="min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:overflow-y-auto">
              {sectionBody}
            </div>
          </div>
        </main>
      ) : (
        <>
        {sharedAudio && (
          <div className="shrink-0 border-b border-sky-100 bg-sky-50 px-3 py-2 dark:border-sky-900 dark:bg-sky-950/40 sm:px-6">
            <ListeningAudio set={{ ...current.sets[0], audio_url: sharedAudio }} once={Boolean(mock?.audio_once)} storageKey={key(`played:all:${sec}`)} />
          </div>
        )}
        <main ref={qPane} className="min-h-0 flex-1 overflow-y-auto bg-white dark:bg-slate-900">
          {sectionBody}
        </main>
        </>
      )}

      {/* Part navigator */}
      <footer className="flex shrink-0 items-stretch gap-2 border-t border-slate-200 bg-white px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900 sm:px-3">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:thin]">
          {current.sets.map((ps, i) => {
            const qs = ps.questions.filter((q) => q.type !== "speaking_question");
            const isOn = i === part;
            const doneN = qs.filter((q) => isAnswered(answers[q.id])).length + (current.skill === "writing" && (writing[ps.id] ?? "").trim() ? 1 : 0);
            return (
              <div key={ps.id} className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 transition ${isOn ? "border-indigo-300 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/50" : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"} ${isOn ? "" : "cursor-pointer"}`}
                onClick={() => !isOn && setPart(i)} role={isOn ? undefined : "button"} tabIndex={isOn ? undefined : 0}
                onKeyDown={(e) => { if (!isOn && (e.key === "Enter" || e.key === " ")) setPart(i); }}>
                <span className="whitespace-nowrap text-sm font-bold"><T>{PART_LABEL[current.skill]}</T> {ps.part}{isOn && qs.length ? ":" : ""}</span>
                {isOn && qs.length > 0 ? (
                  <span className="flex gap-1">
                    {qs.map((q) => (
                      <button key={q.id} type="button" onClick={() => goTo(q.id)} aria-label={`Question ${q.number}${isAnswered(answers[q.id]) ? ", answered" : ""}`}
                        className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-1 text-xs font-bold transition ${isAnswered(answers[q.id]) ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"}`}>
                        {q.number}
                      </button>
                    ))}
                  </span>
                ) : (
                  <span className="whitespace-nowrap text-sm text-slate-500">{qs.length ? <>{doneN}/{qs.length} <T>answered</T></> : current.skill === "writing" ? (doneN ? <T>{"written"}</T> : <T>{"not started"}</T>) : current.skill === "speaking" ? <>{recorded([ps])}/{recTargets([ps]).length} <T>recorded</T></> : <>{ps.questions.length} <T>questions</T></>}</span>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" disabled={part === 0} onClick={() => setPart(part - 1)} aria-label="Previous part"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 disabled:opacity-30 dark:bg-slate-800 dark:text-slate-200"><ChevronLeft size={18} /></button>
          <button type="button" disabled={part >= current.sets.length - 1} onClick={() => setPart(part + 1)} aria-label="Next part"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white transition hover:bg-slate-700 disabled:opacity-30 dark:bg-white dark:text-slate-900"><ChevronRight size={18} /></button>
          {sectionQs.length > 0 && current.skill !== "speaking" && current.skill !== "writing" && (
            <button type="button" onClick={() => setReview(true)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-200">
              <ClipboardList size={16} aria-hidden /><span className="hidden md:inline"><T>Review</T></span>
            </button>
          )}
          <button type="button" disabled={submitting}
            onClick={() => { if (confirm(lastSection ? "Submit the test now?" : `Finish ${SKILL_LABEL[current.skill]} and go to the next section? You cannot come back.`)) next(); }}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : lastSection ? <Send size={16} /> : <Flag size={16} />}
            <span className="hidden sm:inline">{lastSection ? <T>{"Submit"}</T> : <T>{"Finish section"}</T>}</span>
          </button>
        </div>
      </footer>
      {review && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Review your answers">
          <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <ClipboardList size={18} className="text-indigo-600" aria-hidden />
              <p className="flex-1 font-bold"><T>Review your answers</T> · {answered}/{sectionQs.length} <T>answered</T></p>
              <button type="button" onClick={() => setReview(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"><X size={18} /></button>
            </div>
            <div className="overflow-y-auto p-4">
              {current.sets.map((ps, i) => (
                <div key={ps.id} className="mb-4">
                  <p className="mb-2 text-sm font-bold text-slate-500"><T>{PART_LABEL[current.skill]}</T> {ps.part}{ps.title ? ` · ${ps.title}` : ""}</p>
                  <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {ps.questions.filter((q) => q.type !== "speaking_question").map((q) => {
                      const v = answers[q.id]; const done = isAnswered(v);
                      return (
                        <button key={q.id} type="button" onClick={() => { setReview(false); setPart(i); setTimeout(() => goTo(q.id), 150); }}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition hover:border-indigo-400 ${done ? "border-slate-200 dark:border-slate-700" : "border-amber-300 bg-amber-50 dark:bg-amber-950/30"}`}>
                          <span className={`flex h-7 min-w-7 items-center justify-center rounded-lg text-xs font-bold ${done ? "bg-indigo-600 text-white" : "bg-amber-200 text-amber-900"}`}>{q.number}</span>
                          <span className={`min-w-0 flex-1 truncate ${done ? "font-semibold" : "italic text-amber-800"}`}>{done ? (Array.isArray(v) ? v.join(", ") : v) : <T>{"Not answered"}</T>}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button type="button" onClick={() => setReview(false)} className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold dark:border-slate-700"><T>Back to the test</T></button>
              <button type="button" disabled={submitting} onClick={() => { if (confirm(lastSection ? "Submit the test now?" : `Finish ${SKILL_LABEL[current.skill]} and go to the next section? You cannot come back.`)) { setReview(false); next(); } }}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700"><Send size={15} aria-hidden /> {lastSection ? <T>{"Submit"}</T> : <T>{"Finish section"}</T>}</button>
            </div>
          </div>
        </div>
      )}
      {submitting && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm">
          <p className="flex items-center gap-2 rounded-2xl bg-white px-5 py-4 font-semibold shadow-xl dark:bg-slate-900"><CheckCircle2 size={18} className="text-emerald-600" /> <T>Marking your answers…</T></p>
        </div>
      )}
    </div>,
    document.body,
  );
}
