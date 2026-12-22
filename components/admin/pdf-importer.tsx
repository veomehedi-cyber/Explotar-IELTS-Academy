"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle2, FileUp, KeyRound, Loader2, Send, Sparkles, Trash2 } from "lucide-react";
import { autoAnswers, importReadingTest } from "@/app/admin/mock-portal-actions";
import { parseAnswerKey, parseListeningPdf, parseReadingPdf, parseSpeakingPdf, parseWritingPdf, type DraftPassage, type DraftQuestion } from "@/lib/portal/pdf-import";
import { QUESTION_TYPE_KEYS, QUESTION_TYPES, type QuestionType } from "@/lib/portal/questions";
import { btn, btnGhost, field, Notice } from "./ui";

const label = "block text-sm font-semibold text-slate-700";
const optsToText = (o: DraftQuestion["options"]) => o.map((x) => `${x.id}. ${x.label}`).join("\n");
const textToOpts = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => {
  const m = l.match(/^([A-Z]|[ivxlc]{1,6})[.)]\s+(.+)$/i);
  return m ? { id: m[1].length === 1 ? m[1].toUpperCase() : m[1].toLowerCase(), label: m[2] } : { id: String.fromCharCode(65 + i), label: l };
});

/** Admin: upload an IELTS Reading PDF, check what was detected, add answers, save. */
/** `afterSave`: where to go once saved (the portal uses this to stay on its own page). */
export function PdfImporter({ afterSave, auto = false, skill = "reading" }: { afterSave?: string; auto?: boolean; skill?: "reading" | "listening" | "writing" | "speaking" } = {}) {
  const listening = skill === "listening";
  const writing = skill === "writing";
  const speaking = skill === "speaking";
  const unit = listening || speaking ? "Part" : writing ? "Task" : "Passage";
  // Listening: the recording (one MP3 for the whole test, or one per part).
  const [audio, setAudio] = useState<string[]>([]);
  const [audioBusy, setAudioBusy] = useState(false);
  const router = useRouter();
  const [stage, setStage] = useState<"pick" | "reading" | "review">("pick");
  const [fileName, setFileName] = useState("");
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("medium");
  // One button: Publish. Everything still missing is marked red first.
  const status = "published" as const;
  const makeMock = true;
  const [passages, setPassages] = useState<DraftPassage[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [key, setKey] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [saving, startSave] = useTransition();
  // Answers found automatically (Gemini reads the passages).
  const [ai, setAi] = useState<{ state: "idle" | "working" | "done" | "error"; text?: string }>({ state: "idle" });
  const [aiNums, setAiNums] = useState<Set<number>>(new Set());
  const runAi = async (ps: DraftPassage[], autoTitle?: string) => {
    setAi({ state: "working" });
    // One request per passage (each gets the full time limit); answers from the passages that worked are kept.
    const parts = await Promise.all(ps.filter((p) => p.questions.length).map((p) =>
      autoAnswers([p]).catch(() => ({ error: "Could not reach the answer service.", answers: undefined }))));
    const got: Record<number, string> = Object.assign({}, ...parts.map((x) => x.answers ?? {}));
    const failed = parts.filter((x) => !x.answers).length;
    if (!Object.keys(got).length) {
      setAi({ state: "error", text: parts.find((x) => x.error)?.error });
      if (auto) setMsg({ tone: "error", text: "The answers could not be found automatically. Press “Find again”, or fill in the red boxes and press Publish." });
      return;
    }
    const next = ps.map((p) => ({ ...p, questions: p.questions.map((q) => {
      const a = got[q.number];
      return !a || q.answer.trim() || q.type === "speaking_question" ? q : { ...q, answer: a };
    }) }));
    setPassages(next);
    setAiNums(new Set(Object.keys(got).map(Number)));
    setAi({ state: failed ? "error" : "done", text: failed ? `${Object.keys(got).length} answers found; ${failed} passage${failed > 1 ? "s" : ""} did not answer in time — press “Find again”.` : `${Object.keys(got).length} answers found automatically.` });
    // Hands-free: if nothing is missing, publish straight away.
    if (auto && autoTitle !== undefined && problemsOf(autoTitle, next) === 0) {
      setMsg({ tone: "ok", text: "Everything was detected. Publishing…" });
      save(autoTitle, next);
    } else if (auto) {
      setMsg({ tone: "error", text: "A few things could not be detected automatically — they are marked in red. Fill them in and press Publish." });
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) { setMsg({ tone: "error", text: "Please choose a PDF file." }); return; }
    if (file.size > 25 * 1024 * 1024) { setMsg({ tone: "error", text: "The PDF is larger than 25 MB." }); return; }
    setMsg(null); setStage("reading"); setFileName(file.name);
    try {
      const { extractPdfLines, renderPdfFigure } = await import("@/lib/portal/pdf-extract");
      const draft = (listening ? parseListeningPdf : writing ? parseWritingPdf : speaking ? parseSpeakingPdf : parseReadingPdf)(await extractPdfLines(file));
      // Writing Task 1: cut the chart / diagram out of the PDF and upload it.
      if (writing) {
        for (const p of draft.passages) {
          if (!p.figure) continue;
          try {
            const blob = await renderPdfFigure(file, p.figure.page, p.figure.fromTop);
            if (blob) {
              const { uploadToMedia } = await import("./media-upload");
              p.image = await uploadToMedia(new File([blob], `task${p.part}-chart.png`, { type: "image/png" }), "writing");
            }
          } catch (e) { console.error(e); draft.warnings.push(`Task ${p.part}: the chart could not be cut out — add the picture below.`); }
        }
      }
      setTitle(draft.title); setPassages(draft.passages); setWarnings(draft.warnings); setStage("review");
      setAiNums(new Set());
      const t = draft.title || file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
      if (!draft.title) setTitle(t);
      if (auto) {
        // Teacher-marked: no answers needed. Publish straight away when passages and questions were found.
        if (problemsOf(t, draft.passages) === 0) { setMsg({ tone: "ok", text: "Passages and questions found. Publishing…" }); save(t, draft.passages); }
        else if (listening && !audio.length && problemsOf(t, draft.passages) === 1) setMsg({ tone: "error", text: "Questions found. Now add the recording (MP3) — the test is published as soon as it is uploaded." });
        else setMsg({ tone: "error", text: "A few things could not be detected — they are marked in red. Fill them in and press Publish." });
      } else if (draft.passages.some((p) => p.questions.length)) void runAi(draft.passages, t);
    } catch (e) {
      console.error(e);
      setMsg({ tone: "error", text: "Could not read this PDF. If it is a scanned image, it has no text to detect." });
      setStage("pick");
    }
  };

  const updateQ = (pi: number, qi: number, patch: Partial<DraftQuestion>) =>
    setPassages((ps) => ps.map((p, i) => (i !== pi ? p : { ...p, questions: p.questions.map((q, j) => (j === qi ? { ...q, ...patch } : q)) })));
  const updateP = (pi: number, patch: Partial<DraftPassage>) => setPassages((ps) => ps.map((p, i) => (i === pi ? { ...p, ...patch } : p)));

  const applyKey = () => {
    const map = parseAnswerKey(key);
    let n = 0;
    setPassages((ps) => ps.map((p) => ({ ...p, questions: p.questions.map((q) => { const a = map.get(q.number); if (a) { n++; return { ...q, answer: a }; } return q; }) })));
    setMsg({ tone: map.size ? "ok" : "error", text: map.size ? `Answers filled for ${map.size} question numbers.` : "No answers found. Write one per line, like: 1 TRUE" });
    void n;
  };

  const total = passages.reduce((a, p) => a + p.questions.length, 0);
  const missing = passages.reduce((a, p) => a + p.questions.filter((q) => q.type !== "speaking_question" && !q.answer.trim()).length, 0);
  const needAnswers = !auto;
  const qBad = (q: DraftPassage["questions"][number]) => (needAnswers && q.type !== "speaking_question" && !q.answer.trim()) || !q.prompt.trim() || (QUESTION_TYPES[q.type]?.options && q.options.length < 2);
  const problemsOf = (t: string, ps: DraftPassage[], au = audio) => (t.trim() ? 0 : 1) + (listening && !au.length ? 1 : 0)
    + ps.reduce((a, p) => a + (p.title.trim() ? 0 : 1) + (listening || (speaking && p.questions.length) || p.paragraphs.length ? 0 : 1) + (listening && !p.questions.length ? 1 : 0) + p.questions.filter(qBad).length, 0)
    + (writing && !ps.length ? 1 : 0);
  const onAudio = async (files: FileList | null) => {
    const list = Array.from(files ?? []).slice(0, 4);
    if (!list.length) return;
    if (list.some((f) => !/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name))) { setMsg({ tone: "error", text: "Please choose MP3 (or M4A / WAV) audio files." }); return; }
    setAudioBusy(true); setMsg(null);
    try {
      const { uploadToMedia } = await import("./media-upload");
      // One file per part: keep them in part order by file name (…part1, …part2).
      const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      const urls: string[] = [];
      for (const f of sorted) urls.push(await uploadToMedia(f, "listening"));
      setAudio(urls);
      if (auto && stage === "review" && problemsOf(title, passages, urls) === 0) { setMsg({ tone: "ok", text: "Recording added. Publishing…" }); save(title, passages, urls); }
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : "Could not upload the recording." });
    } finally { setAudioBusy(false); }
  };
  const audioBox = listening && (
    <label data-missing={audio.length ? undefined : ""} className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed p-4 transition ${audio.length ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50/60 hover:border-rose-400"}`}>
      <input type="file" accept="audio/*,.mp3,.m4a,.wav" multiple className="sr-only" disabled={audioBusy} onChange={(e) => onAudio(e.target.files)} />
      {audioBusy ? <Loader2 size={22} className="animate-spin text-indigo-600" aria-hidden /> : <FileUp size={22} className={audio.length ? "text-emerald-600" : "text-rose-600"} aria-hidden />}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{audioBusy ? "Uploading the recording…" : audio.length ? `Recording added (${audio.length} file${audio.length > 1 ? "s" : ""})` : "Add the recording (MP3)"}</span>
        <span className="block text-sm text-slate-600">One MP3 for the whole test, or one file per part (name them part1, part2…). Max 50 MB each.</span>
      </span>
      {audio.length > 0 && <audio src={audio[0]} controls preload="none" className="h-9 max-w-full" />}
    </label>
  );
  const problems = problemsOf(title, passages);

  const publish = () => {
    if (ai.state === "working") { setMsg({ tone: "error", text: "Wait a moment — the answers are still being found." }); return; }
    if (problems) {
      setMsg({ tone: "error", text: `${problems} thing${problems === 1 ? "" : "s"} still to fill in — they are marked in red.` });
      document.querySelector("[data-missing]")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    save(title, passages);
  };
  const save = (t: string, ps: DraftPassage[], au = audio) => startSave(async () => {
    setMsg(null);
    const r = await importReadingTest({ title: t, level, status, makeMock, passages: ps, manual: auto, skill, audio: au });
    if (r.error) { setMsg({ tone: "error", text: r.error }); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (afterSave) { setStage("pick"); setPassages([]); setTitle(""); setKey(""); setAudio([]); router.push(afterSave); router.refresh(); return; }
    router.push(r.href ?? "/admin/practice_sets");
  });

  if (stage !== "review") {
    return (
      <div className="space-y-4">
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        {audioBox}
        <label className={`flex min-h-56 cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition ${stage === "reading" ? "border-indigo-300 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/40"}`}>
          <input type="file" accept="application/pdf,.pdf" className="sr-only" disabled={stage === "reading"} onChange={(e) => onFile(e.target.files?.[0])} />
          {stage === "reading" ? <Loader2 size={40} className="animate-spin text-indigo-600" aria-hidden /> : <FileUp size={40} className="text-indigo-600" aria-hidden />}
          <span className="text-lg font-bold">{stage === "reading" ? `Reading ${fileName}…` : speaking ? "Choose the Speaking PDF (Parts 1, 2 and 3)" : writing ? "Choose the Writing PDF (Task 1 and Task 2)" : listening ? "Choose the Listening question paper (PDF)" : "Choose an IELTS Reading PDF"}</span>
          <span className="max-w-lg text-sm text-slate-600">{speaking ? "“Part 1 / 2 / 3” are detected: questions for Parts 1 and 3, the cue card for Part 2." : writing ? "“Writing Task 1” and “Task 2” are detected; the Task 1 chart is cut out of the PDF automatically." : listening ? "Parts (“Part 1 / Section 1”), question groups (“Questions 1–10”), question types and options are detected automatically." : "Passages (“Passage 1 / Reading Passage 1”), question groups (“Questions 1–7”), question types and options are detected automatically."}</span>
        </label>
        <p className="text-xs text-slate-500">Only upload material your academy owns or has permission to use.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
        <CheckCircle2 size={22} aria-hidden />
        <p className="flex-1 font-semibold">Found {passages.length} {unit.toLowerCase()}{passages.length === 1 ? "" : "s"} and {total} questions in {fileName}.</p>
        <button type="button" className={btnGhost} onClick={() => { setStage("pick"); setPassages([]); }}>Choose another PDF</button>
      </div>
      {audioBox}
      {warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="mb-1 flex items-center gap-2 font-bold"><AlertTriangle size={16} aria-hidden /> Please check</p>
          <ul className="list-disc pl-5">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
      )}

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <label className={`${label} sm:col-span-2`}>Test title
          <input className={`${field} mt-1 ${title.trim() ? "" : "border-rose-400 bg-rose-50 ring-2 ring-rose-200"}`} data-missing={title.trim() ? undefined : ""} value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)} />
          {!title.trim() && <span className="mt-1 block text-xs font-semibold text-rose-600">Fill in the test title</span>}
        </label>
        <label className={label}>Difficulty
          <select className={`${field} mt-1`} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select>
        </label>
      </section>

      <section className={`${auto ? "hidden" : "flex"} flex-wrap items-center gap-3 rounded-2xl border p-4 ${ai.state === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : ai.state === "done" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-indigo-200 bg-indigo-50 text-indigo-950"}`}>
        {ai.state === "working" ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Sparkles size={20} aria-hidden />}
        <p className="min-w-0 flex-1 text-sm" aria-live="polite">
          {ai.state === "working" && <b>Reading the passages and finding the answers automatically… (usually under a minute)</b>}
          {ai.state === "done" && <><b>{ai.text}</b> They are marked <span className="rounded bg-violet-100 px-1 text-xs font-bold text-violet-700">AI</span> — have a quick look, then Publish.</>}
          {ai.state === "error" && <><b>Automatic answers didn&apos;t work.</b> {ai.text}</>}
          {ai.state === "idle" && <b>Answers can be found automatically from the passages.</b>}
        </p>
        <button type="button" disabled={ai.state === "working" || !passages.length} onClick={() => runAi(passages)} className={`${btnGhost} bg-white`}>
          <Sparkles size={15} aria-hidden /> {ai.state === "idle" ? "Find answers" : "Find again"}
        </button>
      </section>

      <section className={`rounded-2xl border border-slate-200 bg-white p-5 ${auto ? "hidden" : ""}`}>
        <h2 className="flex items-center gap-2 font-bold"><KeyRound size={18} aria-hidden /> Answer key (optional)</h2>
        <p className="mt-1 text-sm text-slate-600">The PDF has no answers. Paste them here (one per line, e.g. <code className="rounded bg-slate-100 px-1">1 TRUE</code>, <code className="rounded bg-slate-100 px-1">8 cow dung</code>, <code className="rounded bg-slate-100 px-1">27 G</code>) and press Fill — or type each answer below. Spelling variants: <code className="rounded bg-slate-100 px-1">colour / color</code>.</p>
        <textarea className={`${field} mt-2 font-mono`} rows={5} value={key} onChange={(e) => setKey(e.target.value)} placeholder={"1 TRUE\n2 FALSE\n3 NOT GIVEN"} />
        <button type="button" onClick={applyKey} className={`${btnGhost} mt-2`}>Fill answers</button>
      </section>

      {passages.map((p, pi) => (
        <section key={pi} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-white p-4">
            <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-sm font-bold text-white">{unit} {p.part}</span>
            <input className={`${field} min-w-[16rem] flex-1 font-semibold ${p.title.trim() ? "" : "border-rose-400 bg-rose-50 ring-2 ring-rose-200"}`} data-missing={p.title.trim() ? undefined : ""} placeholder={`${unit} title (required)`} value={p.title} onChange={(e) => updateP(pi, { title: e.target.value })} aria-label={`${unit} title`} />
            <span className="text-sm text-slate-500">{listening ? "" : `${p.paragraphs.length} paragraphs · `}{p.questions.length} questions</span>
          </div>
          <div className={`grid gap-5 p-4 ${listening ? "" : "lg:grid-cols-2"}`}>
            {writing && (
              <div className="space-y-2">
                <p className={label}>{p.part === 1 ? "Chart / diagram (Task 1)" : "Picture (optional)"}</p>
                {p.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.image} alt={`Task ${p.part} picture`} className="max-h-80 rounded-xl border border-slate-200 bg-white" />
                  : <p className="text-sm text-slate-500">No picture.</p>}
                <div className="flex flex-wrap gap-2">
                  <label className={`${btnGhost} cursor-pointer`}>
                    <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                      const f = e.target.files?.[0]; if (!f) return;
                      try { const { uploadToMedia } = await import("./media-upload"); const url = await uploadToMedia(f, "writing"); updateP(pi, { image: url }); }
                      catch (err) { setMsg({ tone: "error", text: err instanceof Error ? err.message : "Upload failed." }); }
                    }} />
                    {p.image ? "Replace picture" : "Add picture"}
                  </label>
                  {p.image && <button type="button" className={btnGhost} onClick={() => updateP(pi, { image: undefined })}>Remove picture</button>}
                </div>
              </div>
            )}
            <label className={`${label} ${listening || (speaking && !p.paragraphs.length) ? "hidden" : ""}`}>{writing ? "Task text (what students answer)" : speaking ? "Cue card text" : "Passage text (blank line between paragraphs)"}
              <textarea className={`${field} mt-1 min-h-[28rem] font-normal leading-7`} value={p.paragraphs.join("\n\n")}
                onChange={(e) => updateP(pi, { paragraphs: e.target.value.split(/\n\s*\n/).map((x) => x.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean) })} />
            </label>
            <div className="max-h-[34rem] space-y-3 overflow-y-auto pr-1">
              {p.questions.map((q, qi) => {
                const head = qi === 0 || p.questions[qi - 1].group !== q.group ? q.group : null;
                const needsOptions = QUESTION_TYPES[q.type]?.options;
                return (
                  <div key={qi}>
                    {head && <p className="mb-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-900">{head}</p>}
                    <div data-missing={qBad(q) ? "" : undefined} className={`rounded-xl border p-3 ${qBad(q) ? "border-rose-400 bg-rose-50/60 ring-1 ring-rose-200" : "border-slate-200"}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-900 px-1.5 text-sm font-bold text-white">{q.number}</span>
                        <select className="min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm" value={q.type} aria-label={`Type of question ${q.number}`}
                          onChange={(e) => updateQ(pi, qi, { type: e.target.value as QuestionType })}>
                          {QUESTION_TYPE_KEYS.map((k) => <option key={k} value={k}>{QUESTION_TYPES[k].label}</option>)}
                        </select>
                        <input className={`${auto ? "hidden" : ""} min-h-9 min-w-[8rem] flex-1 rounded-lg border px-2 text-sm font-semibold ${q.type !== "speaking_question" && !q.answer.trim() ? "border-rose-500 bg-white placeholder:text-rose-500" : "border-slate-300"}`} placeholder="Fill in the answer" value={q.answer}
                          aria-label={`Answer for question ${q.number}`} onChange={(e) => updateQ(pi, qi, { answer: e.target.value })} />
                        {aiNums.has(q.number) && q.answer.trim() && <span className="rounded bg-violet-100 px-1.5 py-0.5 text-xs font-bold text-violet-700" title="Found automatically">AI</span>}
                        <button type="button" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove question ${q.number}`}
                          onClick={() => setPassages((ps) => ps.map((x, i) => (i !== pi ? x : { ...x, questions: x.questions.filter((_, j) => j !== qi) })))}><Trash2 size={15} /></button>
                      </div>
                      <textarea className={`${field} mt-2 text-sm`} rows={2} value={q.prompt} onChange={(e) => updateQ(pi, qi, { prompt: e.target.value })} aria-label={`Question ${q.number}`} />
                      {needsOptions && (
                        <textarea className={`${field} mt-2 font-mono text-xs`} rows={Math.min(8, Math.max(3, q.options.length))} value={optsToText(q.options)}
                          onChange={(e) => updateQ(pi, qi, { options: textToOpts(e.target.value) })} aria-label={`Options for question ${q.number}`} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}

      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
        <p className="flex-1 text-sm text-slate-600">{problems ? <><b className="text-rose-700">{problems} thing{problems === 1 ? "" : "s"} to fill in</b> (marked in red){missing && needAnswers ? ` — ${missing} answer${missing === 1 ? "" : "s"} missing` : ""}.</> : <b className="text-emerald-700">Everything is filled in. Ready to publish.</b>}</p>
        <button type="button" disabled={saving} onClick={publish}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-600 px-8 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60">
          {saving ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />} Publish
        </button>
      </div>
    </div>
  );
}
