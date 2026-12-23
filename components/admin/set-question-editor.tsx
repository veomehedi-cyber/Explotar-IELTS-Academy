"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ClipboardPaste, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { bulkAddQuestions, deleteSetQuestion, saveSetQuestion, type QState } from "@/app/admin/mock-portal-actions";
import { QUESTION_TYPE_KEYS, QUESTION_TYPES, type QuestionType, type SetQuestion } from "@/lib/portal/questions";
import { btn, btnGhost, field, Notice } from "./ui";

const label = "block text-sm font-semibold text-slate-700";

function Save({ text }: { text: string }) {
  const { pending } = useFormStatus();
  return <button className={btn} disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} {text}</button>;
}

function answerHint(type: QuestionType) {
  if (type === "tfng") return "TRUE, FALSE or NOT GIVEN";
  if (type === "ynng") return "YES, NO or NOT GIVEN";
  if (type === "mcq_multiple") return "Option letters, e.g. B, D";
  if (QUESTION_TYPES[type].options) return "The option letter, e.g. C (or roman numeral for headings, e.g. iv)";
  if (type === "speaking_question") return "Not marked — leave empty";
  return "One accepted answer per line. Spelling variants with |, e.g. colour|color  or  10|ten";
}

function QuestionForm({ setId, q, nextNumber, onDone }: { setId: string; q?: SetQuestion; nextNumber: number; onDone?: () => void }) {
  const [state, action] = useActionState<QState, FormData>(async (s, f) => {
    const r = await saveSetQuestion(s, f);
    if (r.ok) onDone?.();
    return r;
  }, {});
  const [type, setType] = useState<QuestionType>(q?.type ?? "blanks");
  const hasOptions = QUESTION_TYPES[type].options;
  return (
    <KeepForm action={action} className="space-y-4">
      <input type="hidden" name="set_id" value={setId} />
      {q && <input type="hidden" name="id" value={q.id} />}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && !q && <Notice>{state.ok}</Notice>}
      <div className="grid gap-4 sm:grid-cols-[110px_1fr]">
        <label className={label}>Number
          <input name="number" type="number" min={1} max={200} defaultValue={q?.number ?? nextNumber} className={`${field} mt-1`} required />
        </label>
        <label className={label}>Question type
          <select name="type" value={type} onChange={(e) => setType(e.target.value as QuestionType)} className={`${field} mt-1`}>
            {QUESTION_TYPE_KEYS.map((k) => <option key={k} value={k}>{QUESTION_TYPES[k].label}</option>)}
          </select>
        </label>
      </div>
      <label className={label}>Group instructions (optional)
        <input name="group_instructions" defaultValue={q?.group_instructions ?? ""} className={`${field} mt-1`} placeholder="Questions 1–5: Complete the notes. Write ONE WORD ONLY." />
      </label>
      <label className={label}>Question
        <textarea name="prompt" rows={2} defaultValue={q?.prompt ?? ""} className={`${field} mt-1`} required
          placeholder={type === "blanks" ? "Name of hotel: ______ Hotel" : "Write the question or statement"} />
      </label>
      {hasOptions && (
        <label className={label}>Options — one per line
          <textarea name="options" rows={4} defaultValue={(q?.options ?? []).map((o) => `${o.id}. ${o.label}`).join("\n")} className={`${field} mt-1 font-mono`}
            placeholder={"A. to book a room\nB. to cancel a booking\nC. to make a complaint"} />
        </label>
      )}
      {type !== "speaking_question" && (
        <label className={label}>Correct answer
          <textarea name="answers" rows={2} defaultValue={(q?.answers ?? []).join("\n")} className={`${field} mt-1 font-mono`} />
          <span className="mt-1 block text-xs font-normal text-slate-500">{answerHint(type)}</span>
        </label>
      )}
      <label className={label}>Explanation (optional, shown after submitting)
        <textarea name="explanation" rows={2} defaultValue={q?.explanation ?? ""} className={`${field} mt-1`} />
      </label>
      <div className="flex gap-2">
        <Save text={q ? "Save question" : "Add question"} />
        {onDone && q && <button type="button" onClick={onDone} className={btnGhost}>Cancel</button>}
      </div>
    </KeepForm>
  );
}

function BulkForm({ setId }: { setId: string }) {
  const [state, action] = useActionState<QState, FormData>(bulkAddQuestions, {});
  return (
    <KeepForm action={action} className="space-y-3">
      <input type="hidden" name="set_id" value={setId} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      {state.ok && <Notice>{state.ok}</Notice>}
      <p className="text-sm text-slate-600">
        One question per line: <code className="rounded bg-slate-100 px-1">number | type | question | options separated by ; | answer</code>.
        Spelling variants separated by <code className="rounded bg-slate-100 px-1">/</code> (do not use | inside a question). Types: {QUESTION_TYPE_KEYS.join(", ")}.
      </p>
      <label className={label}>Group instructions for these questions (optional)
        <input name="group_instructions" className={`${field} mt-1`} placeholder="Questions 1–10: Write NO MORE THAN TWO WORDS." />
      </label>
      <textarea name="bulk" rows={8} className={`${field} font-mono text-xs`} required
        placeholder={"1 | blanks | Name: Sarah ______ | | Jones\n2 | blanks | Phone: ______ | | 07788 459320\n3 | mcq_single | Why is she calling? | A. to book; B. to cancel; C. to complain | B\n4 | tfng | The museum opens daily. | | NOT GIVEN\n5 | blanks | Favourite ______ | | colour / color"} />
      <Save text="Add all" />
    </KeepForm>
  );
}

export function SetQuestionEditor({ setId, questions }: { setId: string; questions: SetQuestion[] }) {
  const [mode, setMode] = useState<"" | "one" | "bulk">(questions.length ? "" : "one");
  const [editing, setEditing] = useState<string | null>(null);
  const nextNumber = questions.reduce((m, q) => Math.max(m, q.number), 0) + 1;
  let lastGroup: string | null = null;

  return (
    <section id="questions" className="mt-10 scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Questions ({questions.length})</h2>
          <p className="text-sm text-slate-600">Answers stay private and are used for automatic marking.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode(mode === "one" ? "" : "one")} className={btn}><Plus size={16} aria-hidden /> Add question</button>
          <button type="button" onClick={() => setMode(mode === "bulk" ? "" : "bulk")} className={btnGhost}><ClipboardPaste size={16} aria-hidden /> Bulk add</button>
        </div>
      </div>

      {mode && (
        <div className="mb-5 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-5">
          <h3 className="mb-3 font-bold">{mode === "one" ? "New question" : "Bulk add questions"}</h3>
          {mode === "one" ? <QuestionForm key={nextNumber} setId={setId} nextNumber={nextNumber} /> : <BulkForm setId={setId} />}
        </div>
      )}

      {questions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">No questions yet.</p>
      ) : (
        <ol className="space-y-2">
          {questions.map((q) => {
            const head = q.group_instructions && q.group_instructions !== lastGroup ? q.group_instructions : null;
            lastGroup = q.group_instructions;
            return (
              <li key={q.id}>
                {head && <p className="mb-1 mt-4 text-sm font-semibold italic text-slate-600">{head}</p>}
                {editing === q.id ? (
                  <div className="rounded-2xl border border-indigo-200 bg-white p-5"><QuestionForm setId={setId} q={q} nextNumber={nextNumber} onDone={() => setEditing(null)} /></div>
                ) : (
                  <div className="flex flex-wrap items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">{q.number}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-slate-900">{q.prompt}</p>
                      {q.options && <p className="mt-1 text-sm text-slate-500">{q.options.map((o) => `${o.id}. ${o.label}`).join(" · ")}</p>}
                      <p className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">{QUESTION_TYPES[q.type]?.label ?? q.type}</span>
                        {q.answers.length > 0 && <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">Answer: {q.answers.join(" / ")}</span>}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => setEditing(q.id)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50" aria-label={`Edit question ${q.number}`}><Pencil size={15} /></button>
                      <form action={deleteSetQuestion} onSubmit={(e) => { if (!confirm(`Delete question ${q.number}?`)) e.preventDefault(); }}>
                        <input type="hidden" name="set_id" value={setId} />
                        <input type="hidden" name="id" value={q.id} />
                        <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-700" aria-label={`Delete question ${q.number}`}><Trash2 size={15} /></button>
                      </form>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
