"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Highlighter, StickyNote, X } from "lucide-react";

/** A marked stretch of the passage: character offsets into its text, with an optional note. */
type Mark = { id: string; start: number; end: number; note?: string };
type Box = { x: number; top: number; bottom: number };
type Picked = Box & { start: number; end: number; text: string };

const NOTE_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 3h16a1 1 0 0 1 1 1v11l-6 6H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path fill="#fde047" d="M15 20v-5h5z"/></svg>';

/** Wraps the text between two offsets in <mark>. The text itself never changes, so offsets stay valid. */
function paint(root: HTMLElement, m: Mark) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits: { n: Text; from: number; to: number }[] = [];
  let pos = 0;
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    const from = Math.max(0, m.start - pos), to = Math.min(n.data.length, m.end - pos);
    if (from < to && n.data.slice(from, to).trim()) hits.push({ n, from, to });
    pos += n.data.length;
  }
  hits.forEach(({ n, from, to }, i) => {
    const t = from > 0 ? n.splitText(from) : n;
    if (to - from < t.data.length) t.splitText(to - from);
    const el = document.createElement("mark");
    el.dataset.mark = m.id;
    t.parentNode!.insertBefore(el, t);
    el.appendChild(t);
    if (m.note !== undefined && i === 0) {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.note = m.id; b.innerHTML = NOTE_ICON;
      b.setAttribute("aria-label", "Open note");
      el.prepend(b);
    }
  });
}

/**
 * A reading passage the student can work on: select text to Highlight, add a Note or Copy it.
 * Click a highlight to remove it; click a note's icon (or its text) to open it. Kept on this device.
 */
export function AnnotatedPassage({ html, storageKey }: { html: string; storageKey: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [open, setOpen] = useState<string | null>(null);
  const [noteBox, setNoteBox] = useState<Box | null>(null);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(v)) setMarks(v.filter((m) => m && typeof m.id === "string" && Number.isInteger(m.start) && Number.isInteger(m.end)));
    } catch { /* storage blocked */ }
    setLoaded(true);
  }, [storageKey]);
  useEffect(() => {
    if (loaded) try { localStorage.setItem(storageKey, JSON.stringify(marks)); } catch { /* storage blocked */ }
  }, [marks, loaded, storageKey]);

  // Redraw only when marks are added or removed (not on every timer tick or typed letter).
  const shape = marks.map((m) => `${m.id}:${m.note !== undefined}`).join(",");
  useEffect(() => {
    if (!root.current) return;
    root.current.innerHTML = html;
    for (const m of marks) paint(root.current, m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, shape]);

  // Works for mouse, touch and keyboard selection alike.
  const readSelection = useCallback(() => {
    const sel = window.getSelection(), el = root.current;
    if (!el || !sel || sel.isCollapsed || !sel.rangeCount) { setPicked(null); return; }
    const r = sel.getRangeAt(0);
    if (!el.contains(r.startContainer) || !el.contains(r.endContainer)) { setPicked(null); return; }
    const text = r.toString();
    if (!text.trim()) { setPicked(null); return; }
    const before = document.createRange();
    before.selectNodeContents(el); before.setEnd(r.startContainer, r.startOffset);
    const start = before.toString().length;
    const b = r.getBoundingClientRect();
    setPicked({ start, end: start + text.length, text: sel.toString(), x: b.left + b.width / 2, top: b.top, bottom: b.bottom });
  }, []);
  const placeNote = useCallback(() => {
    const el = open ? root.current?.querySelector(`mark[data-mark="${open}"]`) : null;
    const b = el?.getClientRects()[0];
    setNoteBox(b ? { x: b.left, top: b.top, bottom: b.bottom } : null);
  }, [open]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const later = () => { clearTimeout(t); t = setTimeout(() => { setCopied(""); readSelection(); }, 150); };
    document.addEventListener("selectionchange", later);
    return () => { clearTimeout(t); document.removeEventListener("selectionchange", later); };
  }, [readSelection]);
  useEffect(() => {
    placeNote();
    const move = () => { placeNote(); readSelection(); };
    window.addEventListener("scroll", move, true);
    const ro = new ResizeObserver(move);
    if (root.current) ro.observe(root.current);
    return () => { window.removeEventListener("scroll", move, true); ro.disconnect(); };
  }, [placeNote, readSelection, shape]);

  const done = () => { window.getSelection()?.removeAllRanges(); setPicked(null); };
  const add = (note?: string) => {
    if (!picked) return;
    const id = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    setMarks((ms) => [...ms, { id, start: picked.start, end: picked.end, ...(note !== undefined ? { note } : {}) }]);
    if (note !== undefined) setOpen(id);
    done();
  };
  const copy = async () => {
    if (!picked) return;
    try { await navigator.clipboard.writeText(picked.text); setCopied("ok"); } catch { setCopied("fail"); }
  };
  const remove = (id: string) => { setMarks((ms) => ms.filter((m) => m.id !== id)); if (open === id) setOpen(null); };
  // A note closed without any text leaves nothing behind.
  const close = () => { const m = marks.find((x) => x.id === open); if (m && !m.note?.trim()) remove(m.id); setOpen(null); };

  const current = marks.find((m) => m.id === open);
  const touch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
  const tool = "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100";
  const clampX = (x: number, half: number) => Math.min(window.innerWidth - half - 8, Math.max(half + 8, x));

  return (
    <>
      <div ref={root}
        className="rich-content mt-4 [&_[data-note]]:absolute [&_[data-note]]:-top-5 [&_[data-note]]:left-0 [&_[data-note]]:flex [&_[data-note]]:h-5 [&_[data-note]]:w-6 [&_[data-note]]:items-center [&_[data-note]]:justify-center [&_[data-note]]:rounded-t [&_[data-note]]:bg-yellow-400 [&_[data-note]]:text-slate-900 [&_mark]:relative [&_mark]:cursor-pointer [&_mark]:bg-yellow-300 [&_mark]:text-slate-900"
        onClick={(e) => {
          if (!window.getSelection()?.isCollapsed) return;
          const id = (e.target as Element).closest<HTMLElement>("[data-mark]")?.dataset.mark;
          const m = marks.find((x) => x.id === id);
          if (!m) return;
          if (m.note !== undefined) { if (open !== m.id) { close(); setOpen(m.id); } } else remove(m.id);
        }} />
      {picked && createPortal(
        <div role="toolbar" aria-label="Selected text" onMouseDown={(e) => e.preventDefault()}
          // Phones show their own menu above the selection, so ours goes below it there.
          style={{ left: clampX(picked.x, 135), top: touch || picked.top < 110 ? Math.min(picked.bottom + 10, window.innerHeight - 60) : picked.top - 52 }}
          className="fixed z-[95] flex w-max -translate-x-1/2 gap-0.5 rounded-xl border border-slate-300 bg-white p-1 shadow-xl">
          <button type="button" onClick={() => add()} className={tool}><Highlighter size={16} className="text-amber-500" aria-hidden /> Highlight</button>
          <button type="button" onClick={() => add("")} className={tool}><StickyNote size={16} aria-hidden /> Note</button>
          <button type="button" onClick={copy} className={tool}>
            {copied === "ok" ? <Check size={16} className="text-emerald-600" aria-hidden /> : <Copy size={16} aria-hidden />} <span aria-live="polite">{copied === "ok" ? "Copied" : copied === "fail" ? "Can't copy" : "Copy"}</span>
          </button>
        </div>, document.body)}
      {current && noteBox && createPortal(
        <div role="dialog" aria-label="Note" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }}
          style={{ left: Math.max(8, Math.min(noteBox.x, window.innerWidth - 258)), top: Math.max(8, Math.min(noteBox.bottom + 4, window.innerHeight - 250)) }}
          className="fixed z-[95] flex h-60 w-[250px] flex-col overflow-hidden rounded-md border border-slate-900 bg-yellow-200 text-slate-900 shadow-2xl">
          <div className="flex justify-end p-1">
            <button type="button" onClick={close} aria-label="Close note" className="flex h-8 w-8 items-center justify-center rounded border border-slate-500 bg-white hover:bg-slate-100"><X size={15} aria-hidden /></button>
          </div>
          <textarea key={current.id} autoFocus value={current.note} maxLength={2000} aria-label="Your note" placeholder="Write your note…"
            onChange={(e) => { const note = e.target.value; setMarks((ms) => ms.map((m) => (m.id === current.id ? { ...m, note } : m))); }}
            className="min-h-0 flex-1 resize-none bg-transparent px-3 text-base leading-6 outline-none placeholder:text-slate-500 focus-visible:outline-none" />
          <div className="flex justify-end bg-slate-500 p-1">
            <button type="button" onClick={() => remove(current.id)} className="min-h-8 rounded bg-white px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50">Delete</button>
          </div>
        </div>, document.body)}
    </>
  );
}
