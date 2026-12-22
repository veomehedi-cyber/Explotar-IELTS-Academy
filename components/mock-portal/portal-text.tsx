"use client";

import { createContext, useCallback, useContext, useMemo, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, X } from "lucide-react";
import { saveTexts } from "@/app/mock-test/text-actions";
import type { PortalTexts, RowTable, TextChange } from "@/lib/portal/texts";

type Field = { label: string; value: string; long?: boolean; original?: string; to: { kind: "ui"; key: string } | { kind: "row"; table: string; id: string; field: string } };
const Ctx = createContext<{ texts: PortalTexts; edit: boolean; open: (title: string, fields: Field[]) => void }>({ texts: {}, edit: false, open: () => { /* outside the portal */ } });

/** Gives every page of the portal its wording, and admins (edit mode) the pen dialog. */
export function PortalTextProvider({ texts: saved, edit, children }: { texts: PortalTexts; edit: boolean; children: React.ReactNode }) {
  const router = useRouter();
  const [local, setLocal] = useState<Record<string, string | null>>({});
  const [box, setBox] = useState<{ title: string; fields: Field[] } | null>(null);
  const [vals, setVals] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [saving, start] = useTransition();
  const texts = useMemo(() => {
    const t: PortalTexts = { ...saved };
    for (const [k, v] of Object.entries(local)) { if (v === null) delete t[k]; else t[k] = v; }
    return t;
  }, [saved, local]);
  const open = useCallback((title: string, fields: Field[]) => { setBox({ title, fields }); setVals(fields.map((f) => f.value)); setError(""); }, []);
  const ctx = useMemo(() => ({ texts, edit, open }), [texts, edit, open]);

  const save = () => start(async () => {
    if (!box) return;
    const changes = box.fields.flatMap((f, i): TextChange[] => vals[i] === f.value ? []
      : f.to.kind === "ui" ? [{ kind: "ui", key: f.to.key, value: vals[i] === f.to.key ? null : vals[i] }] : [{ ...f.to, value: vals[i] }]);
    if (!changes.length) { setBox(null); return; }
    const r = await saveTexts(changes).catch(() => ({ error: "Could not reach the website. Check your internet." }));
    if (r.error) { setError(r.error); return; }
    setLocal((l) => ({ ...l, ...Object.fromEntries(changes.flatMap((c) => (c.kind === "ui" ? [[c.key, c.value]] : []))) }));
    setBox(null);
    router.refresh();
  });

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {box && createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-3 text-slate-900" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setBox(null); }}>
          <form role="dialog" aria-modal="true" aria-label={box.title} className="flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onKeyDown={(e) => { if (e.key === "Escape" && !saving) setBox(null); }} onSubmit={(e) => { e.preventDefault(); save(); }}>
            <div className="flex items-center gap-2 border-b border-slate-200 px-5 py-3">
              <Pencil size={16} className="text-indigo-600" aria-hidden /><p className="flex-1 font-bold">{box.title}</p>
              <button type="button" onClick={() => setBox(null)} disabled={saving} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100"><X size={18} aria-hidden /></button>
            </div>
            <div className="space-y-4 overflow-y-auto px-5 py-4">
              {box.fields.map((f, i) => (
                <label key={i} className="block text-sm font-semibold text-slate-700">{f.label}
                  <textarea autoFocus={i === 0} rows={f.long || vals[i].length > 70 ? 4 : 1} value={vals[i]} onChange={(e) => setVals((v) => v.map((x, j) => (j === i ? e.target.value : x)))}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base font-normal text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
                  {f.to.kind === "ui" && vals[i] !== f.to.key && <button type="button" onClick={() => setVals((v) => v.map((x, j) => (j === i ? (f.to as { key: string }).key : x)))} className="mt-1 text-xs font-semibold text-indigo-700 underline">Put back the original: “{f.to.key.slice(0, 60)}”</button>}
                </label>
              ))}
              {box.fields.some((f) => f.to.kind === "ui") && <p className="text-xs text-slate-500">This changes the same wording everywhere in the portal. Leave it empty to hide it.</p>}
              {error && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-800">{error}</p>}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" onClick={() => setBox(null)} disabled={saving} className="min-h-11 rounded-full border border-slate-300 px-5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-600 px-7 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">{saving && <Loader2 size={15} className="animate-spin" aria-hidden />} Save</button>
            </div>
          </form>
        </div>, document.body)}
    </Ctx.Provider>
  );
}

/** The pen. A span (not a button), because it often sits inside a link or button; it never triggers what it sits in. */
function Pen({ label, onOpen }: { label: string; onOpen: () => void }) {
  const go = (e: React.SyntheticEvent) => { e.preventDefault(); e.stopPropagation(); onOpen(); };
  return (
    <span role="button" tabIndex={0} aria-label={`Edit text: ${label.slice(0, 60)}`} title="Edit this text" data-pen="" onClick={go}
      onMouseDown={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") go(e); }}
      className="ml-1 inline-flex h-[18px] w-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-indigo-600 align-middle text-white shadow-sm ring-1 ring-white transition hover:scale-110 hover:bg-indigo-700">
      <Pencil size={10} aria-hidden />
    </span>
  );
}

/** The current wording for a text, for places that need a plain string. */
export function usePortalText() {
  const { texts } = useContext(Ctx);
  return (s: string) => texts[s] ?? s;
}

/** Portal wording: `<T>Mock Tests</T>`. Admins in edit mode get a pen beside it. */
export function T({ children }: { children?: React.ReactNode }) {
  const { texts, edit, open } = useContext(Ctx);
  const key = (Array.isArray(children) ? children.join("") : String(children ?? "")).trim();
  if (!key) return null;
  const value = texts[key] ?? key;
  return edit ? <>{value}<Pen label={key} onOpen={() => open("Edit text", [{ label: "Text", value, to: { kind: "ui", key } }])} /></> : <>{value}</>;
}

/** Texts that cannot hold a pen themselves (dropdown choices, placeholders): one pen for the lot, edit mode only. */
export function TextsPen({ keys }: { keys: string[] }) {
  const { texts, edit, open } = useContext(Ctx);
  if (!edit) return null;
  return <Pen label={keys[0]} onOpen={() => open("Edit texts", keys.map((key) => ({ label: key, value: texts[key] ?? key, to: { kind: "ui" as const, key } })))} />;
}
export function TOption({ children, value }: { children: string; value: string }) {
  return <option value={value}>{usePortalText()(children)}</option>;
}
export function TInput({ placeholder, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { placeholder: string }) {
  const t = usePortalText()(placeholder);
  return <input {...rest} placeholder={t} aria-label={rest["aria-label"] ?? t} />;
}

/** Pen for texts stored in the database (test titles, questions, words). Edit mode only. */
export function RowPen({ table, id, title, fields }: { table: RowTable; id: string; title: string; fields: { field: string; label: string; value: string | null | undefined; long?: boolean }[] }) {
  const { edit, open } = useContext(Ctx);
  if (!edit) return null;
  return <Pen label={title} onOpen={() => open(title, fields.map((f) => ({ label: f.label, value: f.value ?? "", long: f.long, to: { kind: "row" as const, table, id, field: f.field } })))} />;
}
export const useEditMode = () => useContext(Ctx).edit;
