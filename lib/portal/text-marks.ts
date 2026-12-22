// Marking stretches of text inside rendered HTML by character offset. The text itself never changes,
// so offsets measured before marking stay valid after it.

/** Wraps characters start–end of `root` in <mark> elements (one per text node touched). */
export function wrapRange(root: HTMLElement, start: number, end: number, each: (el: HTMLElement, index: number) => void) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const hits: { n: Text; from: number; to: number }[] = [];
  let pos = 0;
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    const from = Math.max(0, start - pos), to = Math.min(n.data.length, end - pos);
    if (from < to && n.data.slice(from, to).trim()) hits.push({ n, from, to });
    pos += n.data.length;
  }
  hits.forEach(({ n, from, to }, i) => {
    const t = from > 0 ? n.splitText(from) : n;
    if (to - from < t.data.length) t.splitText(to - from);
    const el = document.createElement("mark");
    t.parentNode!.insertBefore(el, t);
    el.appendChild(t);
    each(el, i);
  });
}

export type Picked = { start: number; end: number; text: string; copy: string; x: number; top: number; bottom: number };

/** The current selection as offsets into `root`, or null when nothing in it is selected. */
export function pickedIn(root: HTMLElement | null): Picked | null {
  const sel = window.getSelection();
  if (!root || !sel || sel.isCollapsed || !sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  if (!root.contains(r.startContainer) || !root.contains(r.endContainer)) return null;
  const text = r.toString();
  if (!text.trim()) return null;
  const before = document.createRange();
  before.selectNodeContents(root); before.setEnd(r.startContainer, r.startOffset);
  const start = before.toString().length;
  const b = r.getBoundingClientRect();
  return { start, end: start + text.length, text, copy: sel.toString(), x: b.left + b.width / 2, top: b.top, bottom: b.bottom };
}

/** Where an answer is in the passage. The words are kept too, so it is found again after the passage is edited. */
export type Evidence = { text: string; start: number };
export function findEvidence(full: string, e: Evidence): { start: number; end: number } | null {
  if (!e?.text) return null;
  let best = -1;
  for (let i = full.indexOf(e.text); i >= 0; i = full.indexOf(e.text, i + 1)) if (best < 0 || Math.abs(i - e.start) < Math.abs(best - e.start)) best = i;
  return best < 0 ? null : { start: best, end: best + e.text.length };
}

/** Draws numbered answer boxes. `tone` colours a box (right / wrong / being edited). */
export function drawEvidence(root: HTMLElement, items: { number: number; evidence: Evidence; tone?: "ok" | "bad" | "on" }[]) {
  const full = root.textContent ?? "";
  for (const it of items) {
    const at = findEvidence(full, it.evidence);
    if (at) wrapRange(root, at.start, at.end, (el, i) => {
      el.className = `answer-box ${it.tone ?? ""}`;
      el.dataset.q = String(it.number);
      if (i === 0) el.dataset.n = String(it.number);
    });
  }
}
