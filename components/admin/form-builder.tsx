"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Lock, Plus, Trash2 } from "lucide-react";
import { saveStudyAbroadForm, type FormBuilderState } from "@/app/admin/study-abroad-form-actions";
import { LOCKED_FIELDS, type FieldType, type ProfileField, type ProfileGroup } from "@/lib/validation/study-abroad";
import { btn, btnGhost, field, Notice } from "./ui";

const TYPE_LABELS: Record<FieldType, string> = {
  text: "Short answer",
  textarea: "Long answer",
  select: "Dropdown (choose one)",
  tel: "Phone number",
  email: "Email",
  date: "Date",
  number: "Number",
};

type F = ProfileField & { uid: string; optionsText: string };
type G = Omit<ProfileGroup, "fields"> & { uid: string; fields: F[] };

let n = 0;
const uid = () => `u${++n}`;
const isLocked = (name: string) => (LOCKED_FIELDS as readonly string[]).includes(name);
const toF = (f: ProfileField): F => ({ ...f, uid: uid(), optionsText: (f.options ?? []).join("\n") });
const move = <T,>(list: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const copy = [...list];
  [copy[i], copy[j]] = [copy[j], copy[i]];
  return copy;
};

const iconBtn = "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-30";
const check = "inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60";

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
      <button type="submit" disabled={pending} className={`${btn} px-7`}>
        {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save form
      </button>
      <button type="submit" name="_reset" value="1" disabled={pending} className={btnGhost}
        onClick={(e) => { if (!confirm("Reset the form to the original questions? Your changes will be lost.")) e.preventDefault(); }}>
        Reset to default
      </button>
    </div>
  );
}

export function FormBuilder({ initial }: { initial: ProfileGroup[] }) {
  const [state, action] = useActionState<FormBuilderState, FormData>(saveStudyAbroadForm, {});
  const [groups, setGroups] = useState<G[]>(() => initial.map((g) => ({ ...g, uid: uid(), fields: g.fields.map(toF) })));

  const setGroup = (gi: number, patch: Partial<G>) => setGroups((gs) => gs.map((g, i) => (i === gi ? { ...g, ...patch } : g)));
  const setField = (gi: number, fi: number, patch: Partial<F>) =>
    setGroups((gs) => gs.map((g, i) => (i === gi ? { ...g, fields: g.fields.map((f, j) => (j === fi ? { ...f, ...patch } : f)) } : g)));

  const payload = JSON.stringify(
    groups.map(({ uid: _u, fields, ...g }) => ({
      ...g,
      fields: fields.map(({ uid: _f, optionsText, ...f }) => ({
        ...f,
        options: f.type === "select" ? optionsText.split("\n").map((o) => o.trim()).filter(Boolean) : undefined,
      })),
    }))
  );

  return (
    <KeepForm action={action} className="space-y-5">
      <input type="hidden" name="groups" value={payload} />
      {state.error && <Notice tone="error">{state.error}</Notice>}

      {groups.map((g, gi) => {
        const hasLocked = g.fields.some((f) => isLocked(f.name));
        return (
          <section key={g.uid} className={`rounded-2xl border bg-white shadow-sm ${g.hidden ? "border-dashed border-slate-300 opacity-70" : "border-slate-200"}`}>
            <div className="flex flex-wrap items-start gap-3 border-b border-slate-100 p-4 sm:p-5">
              <span className="mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{gi + 1}</span>
              <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-500">Section title
                  <input className={`${field} mt-1 font-semibold text-slate-900`} value={g.title} maxLength={80} required
                    onChange={(e) => setGroup(gi, { title: e.target.value })} />
                </label>
                <label className="text-xs font-semibold text-slate-500">Subtitle (Bangla)
                  <input className={`${field} mt-1 font-bangla`} value={g.bn} maxLength={80} onChange={(e) => setGroup(gi, { bn: e.target.value })} />
                </label>
              </div>
              <div className="flex gap-1.5">
                <button type="button" className={iconBtn} disabled={gi === 0} onClick={() => setGroups((gs) => move(gs, gi, -1))} aria-label="Move section up"><ArrowUp size={16} /></button>
                <button type="button" className={iconBtn} disabled={gi === groups.length - 1} onClick={() => setGroups((gs) => move(gs, gi, 1))} aria-label="Move section down"><ArrowDown size={16} /></button>
                <button type="button" className={`${iconBtn} hover:border-rose-300 hover:text-rose-700`} disabled={hasLocked}
                  title={hasLocked ? "This section has the name and mobile questions" : "Delete section"}
                  onClick={() => { if (confirm(`Delete the section “${g.title}” and all its questions?`)) setGroups((gs) => gs.filter((_, i) => i !== gi)); }}
                  aria-label="Delete section"><Trash2 size={16} /></button>
              </div>
              <div className="flex w-full flex-wrap gap-2 sm:pl-11">
                <label className={check}>
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={!g.hidden} disabled={hasLocked}
                    onChange={(e) => setGroup(gi, { hidden: !e.target.checked })} />
                  {g.hidden ? <EyeOff size={15} aria-hidden /> : <Eye size={15} aria-hidden />} Show section
                </label>
                <label className={check}>
                  <input type="checkbox" className="h-4 w-4 accent-primary" checked={!!g.optional} disabled={hasLocked}
                    onChange={(e) => setGroup(gi, { optional: e.target.checked })} />
                  Folded (“if applicable”)
                </label>
              </div>
            </div>

            <ol className="divide-y divide-slate-100">
              {g.fields.map((f, fi) => {
                const locked = isLocked(f.name);
                return (
                  <li key={f.uid} className={`p-4 sm:px-5 ${f.hidden ? "bg-slate-50 opacity-70" : ""}`}>
                    <div className="flex flex-wrap items-start gap-2">
                      <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[1fr_200px]">
                        <label className="text-xs font-semibold text-slate-500">Question
                          <input className={`${field} mt-1 text-slate-900`} value={f.label} maxLength={100} required
                            onChange={(e) => setField(gi, fi, { label: e.target.value })} />
                        </label>
                        <label className="text-xs font-semibold text-slate-500">Answer type
                          <select className={`${field} mt-1`} value={f.type ?? "text"} disabled={locked}
                            onChange={(e) => setField(gi, fi, { type: e.target.value as FieldType })}>
                            {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                          </select>
                        </label>
                      </div>
                      <div className="flex gap-1.5 pt-5">
                        <button type="button" className={iconBtn} disabled={fi === 0} onClick={() => setGroup(gi, { fields: move(g.fields, fi, -1) })} aria-label="Move question up"><ArrowUp size={16} /></button>
                        <button type="button" className={iconBtn} disabled={fi === g.fields.length - 1} onClick={() => setGroup(gi, { fields: move(g.fields, fi, 1) })} aria-label="Move question down"><ArrowDown size={16} /></button>
                        <button type="button" className={`${iconBtn} hover:border-rose-300 hover:text-rose-700`} disabled={locked}
                          onClick={() => setGroup(gi, { fields: g.fields.filter((_, j) => j !== fi) })} aria-label="Delete question"><Trash2 size={16} /></button>
                      </div>
                    </div>

                    {f.type === "select" ? (
                      <label className="mt-2 block text-xs font-semibold text-slate-500">Options — one per line
                        <textarea className={`${field} mt-1 font-normal`} rows={Math.min(8, Math.max(3, f.optionsText.split("\n").length + 1))}
                          value={f.optionsText} onChange={(e) => setField(gi, fi, { optionsText: e.target.value })} placeholder={"Option 1\nOption 2"} />
                      </label>
                    ) : f.type !== "date" && (
                      <label className="mt-2 block text-xs font-semibold text-slate-500">Hint inside the box (optional)
                        <input className={`${field} mt-1 font-normal`} value={f.placeholder ?? ""} maxLength={80}
                          onChange={(e) => setField(gi, fi, { placeholder: e.target.value })} />
                      </label>
                    )}

                    <div className="mt-2 flex flex-wrap gap-2">
                      {locked && <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-amber-50 px-3 text-xs font-semibold text-amber-800"><Lock size={13} aria-hidden /> Always asked</span>}
                      <label className={check}>
                        <input type="checkbox" className="h-4 w-4 accent-primary" checked={!f.hidden} disabled={locked}
                          onChange={(e) => setField(gi, fi, { hidden: !e.target.checked })} /> Show
                      </label>
                      <label className={check}>
                        <input type="checkbox" className="h-4 w-4 accent-primary" checked={!!f.required} disabled={locked}
                          onChange={(e) => setField(gi, fi, { required: e.target.checked })} /> Required
                      </label>
                      <label className={check}>
                        <input type="checkbox" className="h-4 w-4 accent-primary" checked={!!f.wide || f.type === "textarea"} disabled={f.type === "textarea"}
                          onChange={(e) => setField(gi, fi, { wide: e.target.checked })} /> Full width
                      </label>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="p-4 sm:px-5">
              <button type="button" className={btnGhost}
                onClick={() => setGroup(gi, { fields: [...g.fields, toF({ name: "", label: "New question", type: "text" })] })}>
                <Plus size={16} aria-hidden /> Add question
              </button>
            </div>
          </section>
        );
      })}

      <button type="button" className={`${btnGhost} w-full border-dashed py-4`}
        onClick={() => setGroups((gs) => [...gs, { uid: uid(), title: "New section", bn: "", fields: [toF({ name: "", label: "New question", type: "text" })] }])}>
        <Plus size={16} aria-hidden /> Add section
      </button>

      <Buttons />
    </KeepForm>
  );
}
