"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ClipboardPaste, FileUp, ImagePlus, Loader2, MapPin, PencilLine, Plus, Send, Trash2, X } from "lucide-react";
import { saveTest } from "@/app/mock-test/test-actions";
import { parseAnswerKey } from "@/lib/portal/pdf-import";
import { PART_LABEL, SKILL_LABEL } from "@/lib/portal/paper";
import { QUESTION_TYPE_KEYS, QUESTION_TYPES, type QuestionType } from "@/lib/portal/questions";
import { hasOptions, isMarked, type EditQuestion, type EditSet, type EditTest } from "@/lib/portal/test-draft";
import { drawEvidence, findEvidence, pickedIn, type Picked } from "@/lib/portal/text-marks";
import { btnGhost, field, Notice } from "./ui";

const RED = "border-rose-500 ring-2 ring-rose-200";
const optsToText = (o: EditQuestion["options"]) => o.map((x) => `${x.id}. ${x.label}`).join("\n");
const textToOpts = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean).map((l, i) => {
  const m = l.match(/^([A-Z]|[ivxlc]{1,6})[.)]\s*(.*)$/i);
  return m ? { id: m[1].length === 1 && !/^[ivx]$/.test(m[1]) ? m[1].toUpperCase() : m[1].toLowerCase(), label: m[2] } : { id: String.fromCharCode(65 + i), label: l };
});
const htmlText = (h: string) => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent ?? ""; };

/** Text box that keeps what is typed while its value is a parsed list (answers, options). */
function ListBox({ value, parse, rows, ...rest }: { value: string; parse: (t: string) => void; rows?: number; className: string; placeholder?: string; "aria-label": string }) {
  const [text, setText] = useState(value);
  const typing = useRef(false);
  useEffect(() => { if (!typing.current) setText(value); }, [value]);
  const p = { ...rest, value: text, onFocus: () => { typing.current = true; }, onBlur: () => { typing.current = false; setText(value); }, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setText(e.target.value); parse(e.target.value); } };
  return rows ? <textarea rows={rows} {...p} /> : <input {...p} />;
}

function AnswerInput({ q, set }: { q: EditQuestion; set: (a: string[]) => void }) {
  const empty = !q.answers.length;
  const name = `Answer for question ${q.number}`;
  if (q.type === "tfng" || q.type === "ynng") {
    return (
      <div className={`flex flex-wrap gap-1 rounded-xl border p-1 ${empty ? RED : "border-slate-300"}`} role="radiogroup" aria-label={name}>
        {(q.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : ["YES", "NO", "NOT GIVEN"]).map((o) => (
          <button key={o} type="button" role="radio" aria-checked={q.answers[0] === o} onClick={() => set(q.answers[0] === o ? [] : [o])}
            className={`min-h-9 rounded-lg px-2.5 text-xs font-bold ${q.answers[0] === o ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{o}</button>
        ))}
      </div>
    );
  }
  if (hasOptions(q.type)) {
    const many = q.type === "mcq_multiple";
    return (
      <div className={`flex flex-wrap gap-1 rounded-xl border p-1 ${empty ? RED : "border-slate-300"}`} role="group" aria-label={name}>
        {q.options.map((o) => {
          const on = q.answers.includes(o.id);
          return <button key={o.id} type="button" title={o.label} aria-pressed={on} onClick={() => set(on ? q.answers.filter((x) => x !== o.id) : many ? [...q.answers, o.id] : [o.id])}
            className={`min-h-9 min-w-9 rounded-lg px-2 text-sm font-bold ${on ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{o.id}</button>;
        })}
        {!q.options.length && <span className="px-2 py-1.5 text-xs text-rose-700">Add the options below first</span>}
      </div>
    );
  }
  return <ListBox value={q.answers.join(" / ")} parse={(t) => set(t.split(/\s+\/\s+|\|/).map((x) => x.trim()).filter(Boolean))} aria-label={name} placeholder="Correct answer"
    className={`min-h-11 w-full rounded-xl border px-3 text-sm font-semibold ${empty ? `${RED} placeholder:text-rose-500` : "border-slate-300"}`} />;
}

/**
 * The test on two sides: the text on the left, its questions with their answers on the right.
 * Selecting words in the text puts a box with the question's number around them.
 */
export function TestEditor({ initial, back, header }: { initial: EditTest; back: string; header?: React.ReactNode }) {
  const router = useRouter();
  const isNew = !initial.sets.some((s) => s.id);
  const [test, setTest] = useState(initial);
  const [at, setAt] = useState(0);
  const [active, setActive] = useState<number | null>(null); // question whose place is being chosen
  const [picked, setPicked] = useState<Picked | null>(null);
  const [editText, setEditText] = useState(false);
  const [keyText, setKeyText] = useState("");
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [dirty, setDirty] = useState(isNew);
  const [saving, start] = useTransition();
  const pane = useRef<HTMLDivElement>(null);
  const set = test.sets[at];
  const marksOn = set.skill === "reading" || set.skill === "listening";
  const hasText = Boolean(set.html.replace(/<[^>]*>/g, "").trim());

  const change = (t: EditTest) => { setTest(t); setDirty(true); };
  const upSet = (patch: Partial<EditSet>, i = at) => { setTest((t) => ({ ...t, sets: t.sets.map((s, j) => (j === i ? { ...s, ...patch } : s)) })); setDirty(true); };
  const upQ = (n: number, patch: Partial<EditQuestion>) => { setTest((t) => ({ ...t, sets: t.sets.map((s, j) => (j === at ? { ...s, questions: s.questions.map((q) => (q.number === n ? { ...q, ...patch } : q)) } : s)) })); setDirty(true); };

  const blanks = test.sets.flatMap((s) => s.questions.filter((q) => isMarked(s.skill, q) && !q.answers.length));
  const total = test.sets.flatMap((s) => s.questions.filter((q) => isMarked(s.skill, q))).length;
  const placed = test.sets.flatMap((s) => s.questions.filter((q) => q.evidence)).length;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Left side: while typing it is a plain editable text; otherwise it shows the numbered boxes.
  const boxes = useMemo(() => set.questions.filter((q) => q.evidence).map((q) => ({ number: q.number, evidence: q.evidence!, tone: q.number === active ? "on" as const : undefined })), [set.questions, active]);
  const boxKey = JSON.stringify(boxes);
  useEffect(() => {
    const el = pane.current;
    if (!el) return;
    if (editText) { el.innerHTML = set.html; el.focus(); try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch { /* old browser */ } return; }
    el.innerHTML = set.html;
    drawEvidence(el, boxes);
    // While editing, the text on screen is the truth: it must not be redrawn on every key.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, editText, boxKey, editText ? "" : set.html]);

  useEffect(() => {
    if (editText || !marksOn) { setPicked(null); return; }
    let t: ReturnType<typeof setTimeout>;
    const read = () => { clearTimeout(t); t = setTimeout(() => setPicked(pickedIn(pane.current)), 150); };
    const move = () => setPicked((p) => (p ? pickedIn(pane.current) : p));
    document.addEventListener("selectionchange", read);
    window.addEventListener("scroll", move, true);
    return () => { clearTimeout(t); document.removeEventListener("selectionchange", read); window.removeEventListener("scroll", move, true); };
  }, [editText, marksOn]);

  const place = (n: number) => {
    if (!picked) return;
    if (picked.text.length > 1500) { setMsg({ tone: "error", text: "Select a shorter part: only the words the answer comes from." }); return; }
    upQ(n, { evidence: { text: picked.text, start: picked.start } });
    window.getSelection()?.removeAllRanges(); setPicked(null); setActive(null);
  };
  const go = (i: number) => { setAt(i); setActive(null); setEditText(false); setPicked(null); };

  const applyKey = () => {
    const map = parseAnswerKey(keyText);
    let n = 0;
    change({ ...test, sets: test.sets.map((s) => ({ ...s, questions: s.questions.map((q) => {
      const a = map.get(q.number);
      if (!a || !isMarked(s.skill, q)) return q;
      n++;
      if (q.type === "tfng" || q.type === "ynng") {
        const v = a.toUpperCase().replace(/^NG$/, "NOT GIVEN").replace(/^T$/, "TRUE").replace(/^F$/, "FALSE").replace(/^Y$/, "YES").replace(/^N$/, "NO");
        return { ...q, answers: [v] };
      }
      if (hasOptions(q.type)) return { ...q, answers: a.split(/[,\s]+/).map((x) => q.options.find((o) => o.id.toLowerCase() === x.toLowerCase())?.id ?? "").filter(Boolean) };
      return { ...q, answers: a.split(/\s+\/\s+|\|/).map((x) => x.trim()).filter(Boolean) };
    }) })) });
    setMsg(n ? { tone: "ok", text: `${n} answers filled in. Check them, then save.` } : { tone: "error", text: "No answers found. Write one per line, like: 1 TRUE" });
  };

  const upload = async (what: "image" | "audio", files: FileList | null) => {
    const list = Array.from(files ?? []).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!list.length) return;
    if (what === "audio" && list.some((f) => !/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name))) { setMsg({ tone: "error", text: "Please choose MP3 (or M4A / WAV) files." }); return; }
    setBusy(what); setMsg(null);
    try {
      const { uploadToMedia } = await import("./media-upload");
      if (what === "image") { const i = at; upSet({ image: await uploadToMedia(list[0], "writing") }, i); return; }
      const urls: string[] = [];
      for (const f of list.slice(0, 4)) urls.push(await uploadToMedia(f, "listening"));
      setTest((t) => { let k = 0; return { ...t, sets: t.sets.map((s) => (s.skill === "listening" ? { ...s, audio: urls.length === 1 ? urls[0] : urls[k++] ?? null } : s)) }; });
      setDirty(true);
    } catch (e) { setMsg({ tone: "error", text: e instanceof Error ? e.message : "The upload failed." }); } finally { setBusy(""); }
  };

  const save = () => {
    setMsg(null);
    if (blanks.length && !confirm(`${blanks.length} of ${total} questions have no answer yet.\n\nWithout every answer, students will NOT get their result at once: a teacher has to mark each test.\n\nSave anyway?`)) {
      const i = test.sets.findIndex((s) => s.questions.some((q) => isMarked(s.skill, q) && !q.answers.length));
      const n = blanks[0].number; go(i);
      setTimeout(() => document.getElementById(`eq-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
      return;
    }
    start(async () => {
      const r = await saveTest(test).catch(() => ({ error: "Could not reach the website. Check your internet and try again.", question: undefined }));
      if (r.error) {
        setMsg({ tone: "error", text: r.error });
        if (r.question) { const n = r.question; const i = test.sets.findIndex((s) => s.questions.some((q) => q.number === n)); if (i >= 0) go(i); setTimeout(() => document.getElementById(`eq-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 100); }
        return;
      }
      setDirty(false);
      router.push(back); router.refresh();
    });
  };

  const listening = test.sets.some((s) => s.skill === "listening");
  const noAudio = test.sets.some((s) => s.skill === "listening" && !s.audio && !s.html.trim());
  const unit = PART_LABEL[set.skill];
  const [full, setFull] = useState<string | null>(null);
  useEffect(() => setFull(htmlText(set.html)), [set.html]);
  let lastGroup: string | null = null;

  return (
    <div className="space-y-4 text-slate-900">
      {header}
      <section className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_10rem]">
        {(isNew || test.mockId) && <>
          <label className="text-sm font-semibold text-slate-700">Test title
            <input className={`${field} mt-1 ${test.title.trim() ? "" : RED}`} value={test.title} maxLength={150} onChange={(e) => change({ ...test, title: e.target.value })} /></label>
          <label className="text-sm font-semibold text-slate-700">Difficulty
            <select className={`${field} mt-1`} value={test.level} onChange={(e) => change({ ...test, level: e.target.value })}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label>
        </>}
        {listening && (
          <label className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed p-3 sm:col-span-2 ${noAudio ? "border-rose-400 bg-rose-50" : "border-emerald-300 bg-emerald-50"}`}>
            <input type="file" accept="audio/*,.mp3,.m4a,.wav" multiple className="sr-only" disabled={busy === "audio"} onChange={(e) => { void upload("audio", e.target.files); e.target.value = ""; }} />
            {busy === "audio" ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <FileUp size={20} aria-hidden />}
            <span className="min-w-0 flex-1 text-sm"><b className="block">{busy === "audio" ? "Uploading…" : noAudio ? "Add the recording (MP3)" : test.sets.some((s) => s.audio) ? "Recording added — choose another to replace it" : "Read aloud from the script — add an MP3 to replace that"}</b>
              One MP3 for the whole test, or one per part (part1, part2…). Max 50 MB each.</span>
            {set.audio && <audio src={set.audio} controls preload="none" className="h-9 max-w-full" />}
          </label>
        )}
        {total > 0 && (
          <details className="sm:col-span-2">
            <summary className="no-marker flex cursor-pointer items-center gap-2 text-sm font-semibold text-indigo-700"><ClipboardPaste size={16} aria-hidden /> Paste all the answers at once</summary>
            <textarea className={`${field} mt-2 font-mono`} rows={5} value={keyText} onChange={(e) => setKeyText(e.target.value)} placeholder={"1 TRUE\n2 FALSE\n8 colour / color\n27 G"} aria-label="All answers, one per line" />
            <button type="button" onClick={applyKey} className={`${btnGhost} mt-2`}>Fill in the answers</button>
          </details>
        )}
      </section>

      {test.sets.length > 1 && (
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Parts">
          {test.sets.map((s, i) => {
            const left = s.questions.filter((q) => isMarked(s.skill, q) && !q.answers.length).length;
            return <button key={i} type="button" role="tab" aria-selected={i === at} onClick={() => go(i)} className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${i === at ? "bg-indigo-950 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300"}`}>
              {new Set(test.sets.map((x) => x.skill)).size > 1 ? `${SKILL_LABEL[s.skill]} ` : ""}{PART_LABEL[s.skill]} {s.part}
              {left > 0 ? <span className="rounded-full bg-rose-600 px-1.5 text-xs text-white">{left}</span> : s.questions.some((q) => isMarked(s.skill, q)) ? <Check size={14} className="text-emerald-500" aria-label="All answered" /> : null}
            </button>;
          })}
        </div>
      )}

      <div className="grid gap-4 lg:h-[calc(100vh-9rem)] lg:min-h-[34rem] lg:grid-cols-2">
        {/* The text */}
        <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-label="Text">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-slate-50 p-2.5">
            <input className={`min-h-10 min-w-[10rem] flex-1 rounded-lg border border-slate-300 px-3 font-semibold`} value={set.title} maxLength={160} aria-label={`${unit} title`} placeholder={`${unit} title`} onChange={(e) => upSet({ title: e.target.value })} />
            <button type="button" onClick={() => { setActive(null); setEditText(!editText); }} aria-pressed={editText} className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold ${editText ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white text-slate-700"}`}>{editText ? <><Check size={15} aria-hidden /> Done</> : <><PencilLine size={15} aria-hidden /> Edit text</>}</button>
          </div>
          {active !== null && <p className="flex items-center gap-2 bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" role="status"><MapPin size={15} aria-hidden /><span className="flex-1">Select the words where answer {active} is.</span><button type="button" onClick={() => setActive(null)} aria-label="Cancel" className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/20"><X size={15} aria-hidden /></button></p>}
          {active === null && marksOn && hasText && !editText && <p className="border-b border-slate-100 px-4 py-1.5 text-xs text-slate-500">Select words, then choose the question number: a numbered box shows where the answer is.</p>}
          <div className="min-h-0 flex-1 overflow-y-auto p-5 max-lg:max-h-[60vh]">
            {set.skill !== "reading" && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {set.image && <img src={set.image} alt="" className="max-h-72 rounded-xl border border-slate-200" />}
                <label className={`${btnGhost} cursor-pointer`}><input type="file" accept="image/*" className="sr-only" onChange={(e) => { void upload("image", e.target.files); e.target.value = ""; }} />{busy === "image" ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <ImagePlus size={15} aria-hidden />} {set.image ? "Replace picture" : set.skill === "listening" ? "Add a map or picture" : "Add picture"}</label>
                {set.image && <button type="button" className={btnGhost} onClick={() => upSet({ image: null })}>Remove picture</button>}
              </div>
            )}
            {!hasText && !editText && <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{set.skill === "listening" ? "No script. It is optional: press “Edit text” to add one." : "No text. Press “Edit text” to write it."}</p>}
            <div ref={pane} contentEditable={editText} suppressContentEditableWarning role={editText ? "textbox" : undefined} aria-multiline={editText || undefined} aria-label={editText ? "Edit the text" : undefined}
              onInput={(e) => upSet({ html: e.currentTarget.innerHTML })}
              onPaste={(e) => { if (!editText) return; e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); }}
              onClick={(e) => { if (editText || !window.getSelection()?.isCollapsed) return; const n = (e.target as Element).closest<HTMLElement>("[data-q]")?.dataset.q; if (n) document.getElementById(`eq-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }}
              className={`rich-content leading-8 ${editText ? "min-h-40 rounded-xl p-3 outline outline-2 outline-emerald-400" : ""}`} />
          </div>
        </section>

        {/* Its questions */}
        <section className="min-h-0 space-y-3 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 max-lg:max-h-none" aria-label="Questions">
          {!set.questions.length && <p className="p-6 text-center text-sm text-slate-500">{set.skill === "writing" ? "Students write their answer to the text on the left. A teacher marks it." : "No questions in this part."}</p>}
          {set.questions.map((q) => {
            const head = q.group !== lastGroup; lastGroup = q.group;
            const lost = q.evidence && !editText && full !== null && !findEvidence(full, q.evidence);
            return (
              <div key={q.number}>
                {head && <ListBox rows={2} value={q.group} aria-label={`Instructions from question ${q.number}`} placeholder="Instructions for these questions"
                  parse={(t) => { const old = q.group; upSet({ questions: set.questions.map((x) => (x.group === old ? { ...x, group: t } : x)) }); }} className="mb-2 w-full rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-900" />}
                <div id={`eq-${q.number}`} className={`rounded-xl border p-3 ${active === q.number ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"}`}>
                  <div className="flex items-start gap-2">
                    <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-900 px-1.5 text-sm font-bold text-white">{q.number}</span>
                    <textarea className={`${field} flex-1 ${q.prompt.trim() ? "" : RED}`} rows={2} value={q.prompt} aria-label={`Question ${q.number}`} onChange={(e) => upQ(q.number, { prompt: e.target.value })} />
                    <button type="button" aria-label={`Remove question ${q.number}`} onClick={() => { if (confirm(`Remove question ${q.number}?`)) upSet({ questions: set.questions.filter((x) => x.number !== q.number) }); }} className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} aria-hidden /></button>
                  </div>
                  {isMarked(set.skill, q) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 pl-10">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Answer</span>
                      <div className="min-w-[10rem] flex-1"><AnswerInput q={q} set={(answers) => upQ(q.number, { answers })} /></div>
                      {hasText && <button type="button" onClick={() => { setEditText(false); setActive(active === q.number ? null : q.number); }}
                        className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3 text-xs font-bold ${lost ? "bg-rose-100 text-rose-800" : q.evidence ? "bg-amber-100 text-amber-900" : "border border-slate-300 text-slate-700 hover:border-indigo-400"}`}>
                        <MapPin size={13} aria-hidden /> {lost ? "Place changed — mark again" : q.evidence ? "Marked · change" : "Mark in text"}</button>}
                      {q.evidence && <button type="button" onClick={() => upQ(q.number, { evidence: null })} aria-label={`Remove the box of question ${q.number}`} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={14} aria-hidden /></button>}
                    </div>
                  )}
                  {q.type !== "speaking_question" && (
                    <details className="mt-2 pl-10" open={hasOptions(q.type) && q.options.length < 2}>
                      <summary className="no-marker cursor-pointer text-xs font-semibold text-slate-500">{QUESTION_TYPES[q.type]?.label}{hasOptions(q.type) ? ` · ${q.options.length} options` : ""} · <span className="underline">change</span></summary>
                      <select className="mt-2 min-h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm" value={q.type} aria-label={`Type of question ${q.number}`} onChange={(e) => upQ(q.number, { type: e.target.value as QuestionType, answers: [] })}>
                        {QUESTION_TYPE_KEYS.filter((k) => k !== "speaking_question").map((k) => <option key={k} value={k}>{QUESTION_TYPES[k].label}</option>)}
                      </select>
                      {hasOptions(q.type) && <ListBox rows={Math.min(8, Math.max(3, q.options.length))} value={optsToText(q.options)} aria-label={`Options for question ${q.number}`} placeholder={"A. first option\nB. second option"}
                        parse={(t) => { const options = textToOpts(t); const same = optsToText(q.options);
                          // Matching questions of a group share one option list.
                          upSet({ questions: set.questions.map((x) => (x.number === q.number || (q.type !== "mcq_single" && q.type !== "mcq_multiple" && x.group === q.group && optsToText(x.options) === same) ? { ...x, options, answers: x.answers.filter((a) => options.some((o) => o.id === a)) } : x)) }); }}
                        className={`${field} mt-2 font-mono text-xs ${q.options.length < 2 ? RED : ""}`} />}
                    </details>
                  )}
                </div>
              </div>
            );
          })}
          {set.skill !== "writing" && (
            <button type="button" className={`${btnGhost} w-full`} onClick={() => {
              const last = set.questions[set.questions.length - 1]; const used = test.sets.filter((s) => s.skill === set.skill).flatMap((s) => s.questions.map((q) => q.number));
              let n = (last?.number ?? 0) + 1; while (used.includes(n)) n++;
              upSet({ questions: [...set.questions, { number: n, type: set.skill === "speaking" ? "speaking_question" : last?.type ?? "short_answer", prompt: "", options: last?.options ?? [], answers: [], group: last?.group ?? "", evidence: null }] });
            }}><Plus size={15} aria-hidden /> Add a question</button>
          )}
        </section>
      </div>

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      <div className="sticky bottom-[64px] z-20 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-lg lg:bottom-2">
        <p className="min-w-[12rem] flex-1 text-sm">
          {total === 0 ? "A teacher marks this test." : blanks.length ? <><b className="text-rose-700">{blanks.length} of {total} answers missing.</b> Fill in all of them so students get their result at once.</> : <><b className="text-emerald-700">All {total} answers are in.</b> Students get their result as soon as they submit.</>}
          {total > 0 && <span className="text-slate-500"> {placed} marked in the text (optional).</span>}
        </p>
        <button type="button" disabled={saving} onClick={() => { if (!dirty || confirm("Leave without saving?")) { setDirty(false); router.push(back); } }} className={btnGhost}>Cancel</button>
        <button type="button" disabled={saving || Boolean(busy) || noAudio} onClick={save} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-600 px-8 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60">
          {saving ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />} {isNew ? "Publish" : "Save"}</button>
      </div>

      {picked && marksOn && !editText && (
        <div role="toolbar" aria-label="Which answer is here?" onMouseDown={(e) => e.preventDefault()}
          style={{ left: Math.min(window.innerWidth - 168, Math.max(168, picked.x)), top: Math.min(picked.bottom + 8, window.innerHeight - 130) }}
          className="fixed z-[95] w-80 -translate-x-1/2 rounded-xl border border-slate-300 bg-white p-2 shadow-xl">
          {active !== null ? <button type="button" onClick={() => place(active)} className="min-h-10 w-full rounded-lg bg-indigo-600 text-sm font-bold text-white">Answer {active} is here</button> : <>
            <p className="mb-1.5 px-1 text-xs font-semibold text-slate-600">Which question&apos;s answer is here?</p>
            <div className="flex flex-wrap gap-1">{set.questions.filter((q) => isMarked(set.skill, q)).map((q) => (
              <button key={q.number} type="button" onClick={() => place(q.number)} className={`h-9 min-w-9 rounded-lg px-1.5 text-sm font-bold ${q.evidence ? "bg-amber-100 text-amber-900" : "border border-slate-300 hover:border-indigo-500 hover:bg-indigo-50"}`}>{q.number}</button>))}</div>
          </>}
        </div>
      )}
    </div>
  );
}
