// Field definitions for the admin forms, and the conversions between database values and
// the plain text a non-technical admin types (one item per line, "Question / Answer" blocks...).
// Pure functions only: this file is used by both the server and the browser.

export type FieldKind =
  | "text" | "slug" | "textarea" | "url"
  | "int" | "decimal"
  | "select" | "relation" | "bool"
  | "date" | "datetime"
  | "lines" | "tags" | "paragraphs"
  | "syllabus" | "people" | "faqs" | "options"
  | "image" | "pdf" | "media" | "richtext";

export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  help?: string;
  placeholder?: string;
  /** select: fixed choices [value, label] */
  options?: [string, string][];
  /** relation: which lookup list to show (loaded on the server) */
  relation?: "courses" | "batches" | "students" | "branches" | "teachers" | "plans" | "sources" | "categories";
  /** slug: the field it is generated from when left empty */
  from?: string;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  /** Lay the field out across both columns. */
  wide?: boolean;
  defaultValue?: string;
};

const DHAKA_OFFSET_MIN = 6 * 60; // Asia/Dhaka is UTC+6 all year (no DST)

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const looksLikeHtml = (s: string) => /^\s*<(p|h[1-6]|ul|ol|blockquote|div|figure|img|pre)[\s>]/i.test(s);

type Obj = Record<string, unknown>;
const asArr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const s = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

/** Database value -> string shown in the form. */
export function encode(field: Field, value: unknown): string {
  if (value == null) return field.defaultValue ?? "";
  switch (field.kind) {
    case "bool":
      return value ? "on" : "";
    case "lines":
      return asArr(value).map(s).join("\n");
    case "tags":
      return asArr(value).map(s).join(", ");
    case "paragraphs":
      return asArr(value).map(s).join("\n\n");
    case "syllabus":
      return asArr(value)
        .map((m) => `${s((m as Obj).title)}: ${asArr((m as Obj).topics).map(s).join("; ")}`)
        .join("\n");
    case "people":
      return asArr(value)
        .map((p) => [s((p as Obj).name), s((p as Obj).role), s((p as Obj).bio)].join(" | "))
        .join("\n");
    case "faqs":
      return asArr(value)
        .map((f) => `Q: ${s((f as Obj).question)}\nA: ${s((f as Obj).answer)}`)
        .join("\n\n");
    case "options":
      return asArr(value)
        .map((o) => {
          const x = o as Obj;
          const pts = Object.entries((x.points as Obj) ?? {}).map(([k, n]) => `${k} +${s(n)}`).join(", ");
          return [s(x.label), pts, s(x.summary), x.level != null ? `level ${s(x.level)}` : "", x.weak ? `weak ${s(x.weak)}` : ""]
            .filter((part, i) => i === 0 || part)
            .join(" | ");
        })
        .join("\n");
    case "datetime": {
      const d = new Date(s(value));
      if (Number.isNaN(d.getTime())) return "";
      return new Date(d.getTime() + DHAKA_OFFSET_MIN * 60_000).toISOString().slice(0, 16);
    }
    case "date":
      return s(value).slice(0, 10);
    case "richtext": {
      const text = s(value);
      if (!text || looksLikeHtml(text)) return text;
      // Older posts were plain paragraphs: turn them into HTML for the editor.
      return text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    }
    default:
      return s(value);
  }
}

export class FieldError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

/** String from the form -> database value. Throws FieldError on invalid input. */
export function decode(field: Field, raw: FormDataEntryValue | null): unknown {
  const text = typeof raw === "string" ? raw.trim() : "";
  const empty = text === "" || (field.kind === "richtext" && text.replace(/<[^>]*>/g, "").trim() === "" && !/<img/i.test(text));

  if (field.kind === "bool") return raw === "on" || raw === "true";
  if (empty) {
    if (field.required) throw new FieldError(field.name, `${field.label} is required.`);
    if (["lines", "tags", "paragraphs"].includes(field.kind)) return [];
    if (["syllabus", "people", "faqs", "options"].includes(field.kind)) return [];
    return null;
  }

  const lines = () => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  switch (field.kind) {
    case "slug": {
      const v = slugify(text);
      if (!v) throw new FieldError(field.name, "Use letters and numbers for the URL.");
      return v;
    }
    case "url":
      if (!/^https:\/\/\S+$/i.test(text)) throw new FieldError(field.name, "Enter a full link starting with https://");
      return text;
    case "int":
    case "decimal": {
      const n = Number(text);
      if (!Number.isFinite(n) || (field.kind === "int" && !Number.isInteger(n)))
        throw new FieldError(field.name, `${field.label} must be a ${field.kind === "int" ? "whole " : ""}number.`);
      if (field.min != null && n < field.min) throw new FieldError(field.name, `${field.label} must be at least ${field.min}.`);
      if (field.max != null && n > field.max) throw new FieldError(field.name, `${field.label} must be at most ${field.max}.`);
      if (field.step === 0.5 && !Number.isInteger(n * 2)) throw new FieldError(field.name, "Use whole or half numbers, e.g. 7 or 7.5.");
      return n;
    }
    case "select":
      if (field.options && !field.options.some(([v]) => v === text)) throw new FieldError(field.name, `Choose a valid ${field.label.toLowerCase()}.`);
      return text;
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new FieldError(field.name, "Pick a valid date.");
      return text;
    case "datetime": {
      if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)) throw new FieldError(field.name, "Pick a valid date and time.");
      return new Date(`${text}:00+06:00`).toISOString();
    }
    case "lines":
      return lines();
    case "tags":
      return text.split(",").map((t) => t.trim()).filter(Boolean);
    case "paragraphs":
      return text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    case "syllabus":
      return lines().map((l) => {
        const i = l.indexOf(":");
        const title = (i === -1 ? l : l.slice(0, i)).trim();
        const topics = i === -1 ? [] : l.slice(i + 1).split(";").map((t) => t.trim()).filter(Boolean);
        return { title, topics };
      });
    case "people":
      return lines().map((l) => {
        const [name = "", role = "", ...bio] = l.split("|").map((p) => p.trim());
        return { name, role, bio: bio.join(" | ") };
      });
    case "faqs": {
      const out: { question: string; answer: string }[] = [];
      for (const block of text.split(/\n\s*\n/)) {
        const q = block.match(/^\s*Q:\s*([\s\S]*?)(?:\n\s*A:|$)/i)?.[1]?.trim();
        const a = block.match(/\n\s*A:\s*([\s\S]*)$/i)?.[1]?.trim();
        if (!q || !a) throw new FieldError(field.name, "Write each FAQ as a 'Q:' line and an 'A:' line, with a blank line between FAQs.");
        out.push({ question: q, answer: a });
      }
      return out;
    }
    case "options":
      return lines().map((l) => {
        const [label = "", ...rest] = l.split("|").map((p) => p.trim());
        if (!label) throw new FieldError(field.name, "Each line must start with the answer text.");
        const opt: { label: string; points: Record<string, number>; summary: string | null; level: number | null; weak: string | null } =
          { label, points: {}, summary: null, level: null, weak: null };
        for (const part of rest) {
          if (!part) continue;
          const lv = part.match(/^level\s*[:=]?\s*([0-3])$/i);
          const wk = part.match(/^weak\s*[:=]?\s*(grammar|speaking|writing)$/i);
          if (lv) opt.level = Number(lv[1]);
          else if (wk) opt.weak = wk[1].toLowerCase();
          else if (/^[a-z0-9-]+\s*[+:=]?\s*-?\d+(\s*,\s*[a-z0-9-]+\s*[+:=]?\s*-?\d+)*$/i.test(part)) {
            for (const pair of part.split(",")) {
              const m = pair.trim().match(/^([a-z0-9-]+)\s*[+:=]?\s*(-?\d+)$/i);
              if (m) opt.points[m[1].toLowerCase()] = Number(m[2]);
            }
          } else opt.summary = part;
        }
        return opt;
      });
    case "image":
    case "pdf":
    case "media":
      if (!/^https:\/\/\S+$/i.test(text)) throw new FieldError(field.name, "Upload a file or paste a full https:// link.");
      return text;
    default:
      return text;
  }
}
