// Turns the text lines of an IELTS Reading PDF into draft passages and questions.
// Pure functions (no browser or database), so the same code runs in the admin page and in tests.
// The result is a draft: the admin checks it, fixes anything odd and adds the answers before saving.
import type { QuestionType } from "./questions";

export type RawLine = { text: string; size: number; gap: number; page: number };
export type DraftOption = { id: string; label: string };
export type DraftQuestion = { number: number; type: QuestionType; prompt: string; options: DraftOption[]; answer: string; group: string };
export type DraftPassage = { part: number; title: string; paragraphs: string[]; questions: DraftQuestion[];
  /** Writing Task 1: where the chart is (page, and how far down the task text ends, 0–1). */
  figure?: { page: number; fromTop: number }; image?: string };
export type DraftTest = { title: string; passages: DraftPassage[]; warnings: string[] };

const TFNG = ["TRUE", "FALSE", "NOT GIVEN"];
const YNNG = ["YES", "NO", "NOT GIVEN"];
const reGroup = /^Questions?\s+(\d{1,2})\s*(?:[-–—]|to|and)\s*(\d{1,2})\b\s*[:.]?\s*(.*)$/i;
const reSingleGroup = /^Question\s+(\d{1,2})\b\s*[:.]?\s*(.*)$/i;
const rePassage = /^(?:READING\s+)?PASSAGE\s+(\d)\b/i;
const rePartQuestions = /^PART\s+(\d)\s*[—–-]+\s*QUESTIONS\b/i;
const reOption = /^([A-L])\s*[.)]?\s+(?:[○◯●◦•O]\s+)?(\S.*)$/;
const reRoman = /^(i{1,3}|iv|v|vi{1,3}|ix|x|xi{1,3})\s*[.)]?\s+(\S.*)$/i;

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };

/** Drops browser print headers/footers and lines repeated at the top of every page. */
export function cleanLines(lines: RawLine[]): RawLine[] {
  const pages = new Set(lines.map((l) => l.page)).size || 1;
  // Only the first two lines of each page can be a repeated running header.
  const count = new Map<string, number>();
  const topOfPage = new Set<RawLine>();
  for (const p of new Set(lines.map((l) => l.page))) lines.filter((l) => l.page === p).slice(0, 2).forEach((l) => topOfPage.add(l));
  for (const l of topOfPage) count.set(l.text, (count.get(l.text) ?? 0) + 1);
  return lines.filter((l) => {
    const t = l.text;
    if (/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}/.test(t)) return false; // "12/21/26, 3:03 PM ..."
    if (/^https?:\/\/\S+(\s+\d+\s*\/\s*\d+)?$/.test(t)) return false;        // URL + "4/18"
    if (/^\d+\s*\/\s*\d+$/.test(t)) return false;                           // "4/18"
    if (pages > 2 && topOfPage.has(l) && (count.get(t) ?? 0) >= Math.max(3, pages * 0.6)) return false; // repeated page header
    return true;
  });
}

/** Splits "A. educational use B. rare materials C. inferior makes" into options. */
function inlineOptions(text: string): DraftOption[] {
  const out: DraftOption[] = [];
  const re = /(?:^|\s)([A-L])[.)]\s+(.+?)(?=\s+[A-L][.)]\s+|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push({ id: m[1], label: m[2].trim() });
  return out;
}

function detectType(instructions: string, options: DraftOption[]): QuestionType {
  const labels = options.map((o) => o.label.toUpperCase().trim());
  if (labels.length === 3 && TFNG.every((x) => labels.includes(x))) return "tfng";
  if (labels.length === 3 && YNNG.every((x) => labels.includes(x))) return "ynng";
  const ins = instructions.toLowerCase();
  if (/list of headings|correct heading/.test(ins)) return "heading_matching";
  if (/choose\s+(two|three|four)\s+letters/.test(ins)) return "mcq_multiple";
  if (/which paragraph|which section|match each|list of (people|researchers|words|features)|using the list/.test(ins)) return "matching";
  if (/label the (map|diagram|plan)/.test(ins)) return options.length ? "map_labelling" : "blanks";
  if (options.length >= 2) return "mcq_single";
  if (/complete the (sentences?)/.test(ins)) return "sentence_completion";
  if (/answer the questions/.test(ins)) return "short_answer";
  return "blanks";
}

/** Instructions that point at a lettered list shared by the whole group ("the correct ending, A–F"). */
const reSharedList = /correct ending|\blist of\b|using the (?:list|words)|\bA\s*[-–—]\s*[C-L]\b/i;

/** Reads a list printed one item per line (A. … / B. …), joining items that wrap onto the next line. */
function listOptions(texts: string[]): DraftOption[] {
  const out: DraftOption[] = [];
  for (const t of texts) {
    const o = t.match(reOption);
    if (o && o[1] === String.fromCharCode(65 + out.length)) out.push({ id: o[1], label: o[2].trim() });
    else if (out.length) out[out.length - 1].label += ` ${t}`;
  }
  return out;
}

/** Parses one "Questions x–y" block. */
function parseGroup(from: number, to: number, head: string, lines: RawLine[], warnings: string[], lineGap: number): DraftQuestion[] {
  const expected = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const textLines = lines.map((l) => l.text);

  // Shared lists: headings (i, ii, iii…) and word lists (A. … B. …).
  const headings: DraftOption[] = [];
  const wordList: DraftOption[] = [];
  for (const t of textLines) {
    const r = t.match(reRoman);
    if (r && !/^\d/.test(t)) headings.push({ id: r[1].toLowerCase(), label: r[2] });
    const inline = inlineOptions(t);
    const continues = inline.length === 1 && wordList.length >= 2 && inline[0].id === String.fromCharCode(wordList[wordList.length - 1].id.charCodeAt(0) + 1);
    if (inline.length >= 2 || continues) wordList.push(...inline);
  }

  // 1) Numbered statements: a line starting with the next question number.
  type Opt = DraftOption & { extra: { text: string; gap: number }[] };
  const found: { number: number; prompt: string[]; options: Opt[] }[] = [];
  const preList: DraftOption[] = [];
  const instructionLines: string[] = [];
  let cur: (typeof found)[number] | null = null;
  const nextLetter = (o: Opt[]) => (o.length ? String.fromCharCode(o[o.length - 1].id.charCodeAt(0) + 1) : "A");
  for (const l of lines) {
    const t = l.text;
    const next = expected[found.length];
    const m = t.match(/^(\d{1,2})\s*[.)]?\s+(\S.*)$/);
    if (next != null && m && Number(m[1]) === next) {
      cur = { number: next, prompt: [m[2]], options: [] };
      found.push(cur);
      continue;
    }
    if (!cur) {
      // A lettered list before the first question (people, endings, features…) is shared by the group.
      const lo = t.match(reOption);
      if (lo && lo[1] === String.fromCharCode(65 + preList.length)) { preList.push({ id: lo[1], label: lo[2].trim() }); continue; }
      instructionLines.push(t);
      continue;
    }
    const o = t.match(reOption);
    if (o && o[1] === nextLetter(cur.options)) {
      cur.options.push({ id: o[1], label: o[2].trim(), extra: [] });
    } else if (/^[A-L]$/.test(t) && t === nextLetter(cur.options) && cur.options.length) {
      // A long option is printed with its letter centred on its own line: the text lines just
      // before the letter (after a bigger gap) belong to this new option, not the previous one.
      const prev = cur.options[cur.options.length - 1];
      const cut = prev.extra.findIndex((e) => e.gap > lineGap * 1.25);
      const moved = cut >= 0 ? prev.extra.splice(cut) : [];
      cur.options.push({ id: t, label: moved.map((e) => e.text).join(" "), extra: [] });
    } else if (cur.options.length) {
      cur.options[cur.options.length - 1].extra.push({ text: t, gap: l.gap });
    } else cur.prompt.push(t);
  }
  for (const f of found) for (const o of f.options) { o.label = [o.label, ...o.extra.map((e) => e.text)].join(" ").replace(/\s+/g, " ").trim(); }
  const instructions = [head, ...instructionLines.filter((t) => !reRoman.test(t) && inlineOptions(t).length < 2)].filter(Boolean).join(" ").trim();
  const group = `Questions ${from}–${to}: ${instructions}`.trim();

  if (found.length >= Math.ceil(expected.length / 2)) {
    // A list printed after the statements was read as the last statement's own options: share it.
    const last = found[found.length - 1];
    if (found.length > 1 && !preList.length && reSharedList.test(instructions) && last.options.length >= 3 && found.slice(0, -1).every((f) => !f.options.length)) {
      preList.push(...last.options.map(({ id, label }) => ({ id, label })));
      last.options = [];
    }
    // Options of the last question in a group can swallow trailing text; trim very long ones.
    return found.map((f) => {
      const own: DraftOption[] = f.options.map(({ id, label }) => ({ id, label }));
      const shared = own.length ? own : headings.length ? headings : wordList.length ? wordList : preList;
      const type = detectType(instructions, own) === "blanks" && shared.length >= 2
        ? (headings.length ? "heading_matching" : "matching")
        : detectType(instructions, own);
      const prompt = f.prompt.join(" ").replace(/\s+/g, " ").trim();
      return { number: f.number, type, prompt, options: type === "tfng" || type === "ynng" ? [] : shared, answer: "", group };
    });
  }

  // 2) Gap fill inside notes / summaries / flow-charts: the number sits inside the sentence.
  const out: DraftQuestion[] = [];
  const all = textLines.join("\n");
  // Sentence endings (A–F) are printed one per line under the last gap.
  if (wordList.length < 2 && headings.length < 2 && reSharedList.test(textLines.join(" "))) {
    const lastGap = Math.max(...expected.map((n) => textLines.findIndex((t) => new RegExp(`(^|\\s)${n}(\\s|$)`).test(t))));
    const endings = listOptions(textLines.slice(lastGap + 1));
    if (endings.length >= 3) wordList.splice(0, wordList.length, ...endings);
  }
  for (const n of expected) {
    const idx = textLines.findIndex((t) => new RegExp(`(^|\\s)${n}(\\s|$)`).test(t) && !reGroup.test(t));
    if (idx < 0) { warnings.push(`Question ${n}: not found in the PDF text — add it by hand.`); continue; }
    let line = textLines[idx];
    // A sentence that wraps onto the next line belongs to the same gap.
    const nxt = lines[idx + 1];
    if (nxt && nxt.gap < lineGap * 1.25 && !/(^|\s)\d{1,2}(\s|$)/.test(nxt.text) && !reOption.test(nxt.text)) line += ` ${nxt.text}`;
    const prompt = line.replace(new RegExp(`(^|\\s)${n}(\\s|$)`), "$1______$2").replace(/______\s*(?:_{2,}|\.{3,}|…+)/, "______").replace(/^[•●▪]\s*/, "").replace(/\s+/g, " ").trim();
    const type: QuestionType = wordList.length >= 2 ? "matching" : headings.length >= 2 ? "heading_matching" : detectType(instructions, []);
    out.push({ number: n, type, prompt, options: type === "matching" ? wordList : type === "heading_matching" ? headings : [], answer: "", group, idx } as DraftQuestion & { idx: number });
  }
  // The instructions are only the lines before the first gap (not the whole form / notes).
  const first = Math.min(...out.map((q) => (q as DraftQuestion & { idx?: number }).idx ?? 0));
  const shortGroup = `Questions ${from}–${to}: ${[head, ...textLines.slice(0, Number.isFinite(first) ? first : 0)].filter(Boolean).join(" ")}`.replace(/\s+/g, " ").trim();
  for (const q of out) { q.group = shortGroup; delete (q as DraftQuestion & { idx?: number }).idx; }
  if (!all.trim()) warnings.push(`Questions ${from}–${to}: no text found.`);
  return out;
}

/** Main entry: lines → passages with their questions. */
/** "only a few 7 ________." → "only a few ______." */
function tidyPrompt(prompt: string, n: number): string {
  return prompt
    .replace(new RegExp(`(^|\\s)${n}\\s*(_{2,}|\\.{4,}|…+)`), "$1______")
    .replace(/_{2,}|\.{4,}|…{2,}/g, "______")
    .replace(/\s+/g, " ").trim();
}

export function parseReadingPdf(input: RawLine[]): DraftTest {
  const warnings: string[] = [];
  const lines = cleanLines(input);
  const body = median(lines.map((l) => l.size)) || 11;
  // Normal line spacing = the most common gap between body-size lines (paragraph gaps are larger).
  const gapCount = new Map<number, number>();
  for (const l of lines) if (Math.abs(l.size - body) < 0.6 && l.gap < 200) { const g = Math.round(l.gap); gapCount.set(g, (gapCount.get(g) ?? 0) + 1); }
  const lineGap = [...gapCount.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] || body * 1.6;

  const title = lines.find((l) => l.size > body * 1.25 && !rePassage.test(l.text))?.text ?? "Imported reading test";
  const passages: DraftPassage[] = [];
  let current: DraftPassage | null = null;
  let mode: "none" | "passage" | "questions" = "none";
  let inInstruction = false;
  let titleDone = false;
  let groups: { from: number; to: number; head: string; lines: RawLine[]; passage: DraftPassage }[] = [];
  let group: (typeof groups)[number] | null = null;

  let prevPage: number | null = null;
  let passageGap: number | null = null;
  for (const l of lines) {
    const t = l.text;
    const linePage = prevPage;
    prevPage = l.page;
    const pm = t.match(rePassage);
    if (pm && t.length < 40) {
      current = { part: Number(pm[1]), title: "", paragraphs: [], questions: [] };
      passages.push(current);
      mode = "passage"; titleDone = false; inInstruction = false; group = null; passageGap = null;
      continue;
    }
    const qm = t.match(rePartQuestions);
    if (qm) {
      current = passages.find((p) => p.part === Number(qm[1])) ?? current;
      mode = "questions"; group = null;
      continue;
    }
    const gm = t.match(reGroup) ?? (t.match(reSingleGroup) && l.size > body * 1.1 ? t.match(reSingleGroup) : null);
    if (gm && (l.size > body * 1.1 || mode === "questions")) {
      if (!current) { current = { part: passages.length + 1, title: "", paragraphs: [], questions: [] }; passages.push(current); }
      const from = Number(gm[1]);
      const to = gm.length > 3 ? Number(gm[2]) : from;
      group = { from, to: Math.max(from, to), head: (gm.length > 3 ? gm[3] : gm[2]) ?? "", lines: [], passage: current };
      groups.push(group);
      mode = "questions";
      continue;
    }
    if (mode === "passage" && current) {
      if (/^You should spend\b/i.test(t)) { inInstruction = !/below\.?$/i.test(t); continue; }
      if (inInstruction) { inInstruction = !/below\.?$/i.test(t); continue; }
      if (!titleDone && l.size > body * 1.15) { current.title = current.title ? `${current.title} ${t}` : t; continue; }
      titleDone = true;
      const last = current.paragraphs[current.paragraphs.length - 1] ?? "";
      const pageBreak = linePage != null && l.page !== linePage;
      // Compare with the tightest line spacing seen in this passage so far.
      const base = passageGap ?? lineGap;
      const newPara = !current.paragraphs.length || (pageBreak ? /[.?!"'”’)]$/.test(last) : l.gap > base * 1.3);
      if (current.paragraphs.length && !pageBreak && l.gap > 5 && (passageGap == null || l.gap < passageGap)) passageGap = l.gap;
      if (newPara) current.paragraphs.push(t);
      else current.paragraphs[current.paragraphs.length - 1] += ` ${t}`;
      continue;
    }
    if (mode === "questions" && group) group.lines.push(l);
  }

  for (const g of groups) g.passage.questions.push(...parseGroup(g.from, g.to, g.head, g.lines, warnings, lineGap).map((q) => ({ ...q, prompt: tidyPrompt(q.prompt, q.number) })));
  for (const p of passages) {
    if (!p.title) p.title = `Reading Passage ${p.part}`;
    if (!p.paragraphs.length) warnings.push(`Passage ${p.part}: no passage text found.`);
    if (!p.questions.length) warnings.push(`Passage ${p.part}: no questions found.`);
    p.questions.sort((a, b) => a.number - b.number);
  }
  if (!passages.length) warnings.push("No “Passage 1 / Reading Passage 1” heading found. Is this an IELTS Reading PDF?");
  groups = [];
  return { title, passages, warnings };
}

const reWritingTask = /^(?:WRITING\s+)?TASK\s+([12])\b/i;

/** Writing: "WRITING TASK 1 / TASK 2" headings; everything under a heading is that task's question. */
export function parseWritingPdf(input: RawLine[], pageHeights?: Record<number, number>): DraftTest {
  const warnings: string[] = [];
  const lines = cleanLines(input);
  const body = median(lines.map((l) => l.size)) || 11;
  const title = lines.find((l) => l.size > body * 1.25 && !reWritingTask.test(l.text))?.text ?? "Imported writing test";
  const tasks: DraftPassage[] = [];
  let cur: DraftPassage | null = null;
  let lastLine: RawLine | null = null;
  let lines1: RawLine[] = [];
  for (const l of lines) {
    const m = l.text.match(reWritingTask);
    if (m && l.text.length < 40) {
      const n = Number(m[1]);
      cur = tasks.find((t) => t.part === n) ?? null;
      if (!cur) { cur = { part: n, title: `Task ${n}`, paragraphs: [], questions: [] }; tasks.push(cur); }
      lastLine = null;
      continue;
    }
    if (!cur) continue;
    const newPara = !cur.paragraphs.length || (lastLine && (l.page !== lastLine.page || l.gap > body * 2.1));
    if (newPara) cur.paragraphs.push(l.text); else cur.paragraphs[cur.paragraphs.length - 1] += ` ${l.text}`;
    if (cur.part === 1) lines1.push(l);
    lastLine = l;
  }
  const t1 = tasks.find((t) => t.part === 1);
  if (t1 && lines1.length) {
    // The chart is usually on the page where Task 1's text ends, below the text.
    const page = lines1[lines1.length - 1].page;
    t1.figure = { page, fromTop: pageHeights?.[page] ? 0 : 0.35 };
  }
  tasks.sort((a, b) => a.part - b.part);
  for (const t of tasks) if (!t.paragraphs.length) warnings.push(`Task ${t.part}: no question text found.`);
  if (!tasks.length) warnings.push("No “Writing Task 1 / Task 2” heading found. Is this an IELTS Writing PDF?");
  lines1 = [];
  return { title, passages: tasks, warnings };
}

const reSpeakPart = /^PART\s+([1-3])\b/i;

/**
 * Speaking: "PART 1 / 2 / 3". Parts 1 and 3 are lists of questions (short lines without a full stop
 * are topic headings); Part 2 is the cue card text.
 */
export function parseSpeakingPdf(input: RawLine[]): DraftTest {
  const warnings: string[] = [];
  const lines = cleanLines(input);
  const body = median(lines.map((l) => l.size)) || 11;
  const title = lines.find((l) => l.size > body * 1.25 && !reSpeakPart.test(l.text))?.text ?? "Imported speaking test";
  const parts: DraftPassage[] = [];
  let cur: DraftPassage | null = null;
  let topic = "";
  let buf: string[] = [];
  let n = 0;
  for (const l of lines) {
    const t = l.text.replace(/^[•●▪◦\-–]\s*/, "").trim();
    const m = t.match(reSpeakPart);
    if (m && t.length < 60) {
      const p = Number(m[1]);
      cur = parts.find((x) => x.part === p) ?? null;
      if (!cur) { cur = { part: p, title: `Part ${p}`, paragraphs: [], questions: [] }; parts.push(cur); }
      topic = t.replace(reSpeakPart, "").replace(/^[\s:–—-]+/, "").trim(); buf = [];
      continue;
    }
    if (!cur) continue;
    if (cur.part === 2) {
      const last = cur.paragraphs[cur.paragraphs.length - 1];
      if (!last || /[.:?!]$/.test(last) || /^(you should say|and explain)/i.test(t) || l.gap > body * 2.1) cur.paragraphs.push(t);
      else cur.paragraphs[cur.paragraphs.length - 1] = `${last} ${t}`;
      continue;
    }
    if (/\?$/.test(t)) {
      n++;
      cur.questions.push({ number: n, type: "speaking_question", prompt: [...buf, t].join(" ").replace(/\s+/g, " "), options: [], answer: "", group: topic });
      buf = [];
    } else if (t.length <= 45 && !/[.,;:]$/.test(t) && !buf.length) {
      topic = t; // e.g. "Hometown", "Let's talk about food"
    } else if (/[.:]$/.test(t)) {
      buf = []; // an instruction sentence, not part of a question
    } else buf.push(t);
  }
  parts.sort((a, b) => a.part - b.part);
  // Number the questions 1, 2, 3… in order across the parts.
  let k = 0; for (const p of parts) for (const q of p.questions) q.number = ++k;
  for (const p of parts) if (!p.questions.length && !p.paragraphs.length) warnings.push(`Part ${p.part}: nothing found.`);
  if (!parts.length) warnings.push("No “Part 1 / Part 2 / Part 3” heading found. Is this an IELTS Speaking PDF?");
  return { title, passages: parts, warnings };
}

const reListenPart = /^(?:PART|SECTION)\s+([1-4])\b/i;

/**
 * Listening: "PART 1 / SECTION 1" headings, then "Questions 1–10" groups (forms, notes, tables,
 * multiple choice, matching, map labels). There is no passage text; the recording is uploaded separately.
 */
export function parseListeningPdf(input: RawLine[]): DraftTest {
  const warnings: string[] = [];
  const lines = cleanLines(input);
  const body = median(lines.map((l) => l.size)) || 11;
  const gapCount = new Map<number, number>();
  for (const l of lines) if (Math.abs(l.size - body) < 0.6 && l.gap < 200) { const g = Math.round(l.gap); gapCount.set(g, (gapCount.get(g) ?? 0) + 1); }
  const lineGap = [...gapCount.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] || body * 1.6;

  const title = lines.find((l) => l.size > body * 1.25 && !reListenPart.test(l.text) && !reGroup.test(l.text))?.text ?? "Imported listening test";
  const parts: DraftPassage[] = [];
  let current: DraftPassage | null = null;
  const groups: { from: number; to: number; head: string; lines: RawLine[]; part: DraftPassage }[] = [];
  let group: (typeof groups)[number] | null = null;
  for (const l of lines) {
    const t = l.text;
    const pm = t.match(reListenPart);
    if (pm && t.length < 60 && !reGroup.test(t)) {
      const n = Number(pm[1]);
      current = parts.find((p) => p.part === n) ?? null;
      if (!current) { current = { part: n, title: `Part ${n}`, paragraphs: [], questions: [] }; parts.push(current); }
      group = null;
      // "PART 1 Questions 1–10" on one line.
      const rest = t.replace(reListenPart, "").trim();
      const g = rest.match(reGroup);
      if (g) { group = { from: Number(g[1]), to: Math.max(Number(g[1]), Number(g[2])), head: g[3] ?? "", lines: [], part: current }; groups.push(group); }
      continue;
    }
    const gm = t.match(reGroup) ?? (t.match(reSingleGroup) && l.size > body * 1.1 ? t.match(reSingleGroup) : null);
    if (gm) {
      const from = Number(gm[1]);
      const to = gm.length > 3 ? Number(gm[2]) : from;
      // No part heading yet: IELTS Listening has 10 questions per part.
      if (!current || (from > current.part * 10 && from <= 40)) {
        const n = Math.min(4, Math.floor((from - 1) / 10) + 1);
        current = parts.find((p) => p.part === n) ?? null;
        if (!current) { current = { part: n, title: `Part ${n}`, paragraphs: [], questions: [] }; parts.push(current); }
      }
      group = { from, to: Math.max(from, to), head: (gm.length > 3 ? gm[3] : gm[2]) ?? "", lines: [], part: current };
      groups.push(group);
      continue;
    }
    if (group) group.lines.push(l);
  }
  for (const g of groups) g.part.questions.push(...parseGroup(g.from, g.to, g.head, g.lines, warnings, lineGap).map((q) => ({ ...q, prompt: tidyPrompt(q.prompt, q.number) })));
  parts.sort((a, b) => a.part - b.part);
  for (const p of parts) {
    if (!p.questions.length) warnings.push(`Part ${p.part}: no questions found.`);
    p.questions.sort((a, b) => a.number - b.number);
  }
  if (!parts.length) warnings.push("No “Part 1 / Section 1” or “Questions 1–10” heading found. Is this an IELTS Listening PDF?");
  return { title, passages: parts, warnings };
}

/** "1 TRUE", "2. FALSE", "8) cow dung", "27 G" (one per line, or separated by commas/semicolons). */
export function parseAnswerKey(text: string): Map<number, string> {
  const map = new Map<number, string>();
  for (const chunk of text.split(/\n|;|,(?=\s*\d)/)) {
    const m = chunk.trim().match(/^(?:Q(?:uestion)?\s*)?(\d{1,2})\s*[.):-]?\s+(.+)$/i);
    if (m) map.set(Number(m[1]), m[2].trim());
  }
  return map;
}
