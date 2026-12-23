"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Plus } from "lucide-react";
import { deleteQuestion, saveQuestion, type FormState } from "@/app/admin/actions";
import { ConfirmDelete } from "./confirm-delete";
import { btn, btnGhost, field as inputClass, Notice } from "./ui";

export type AdminQuestion = {
  id: string;
  position: number;
  type: "multiple_choice" | "true_false_not_given" | "short_answer";
  context: string | null;
  prompt: string;
  options: { id: string; label: string }[] | null;
  accepted_answers: string[];
  explanation: string | null;
};

const TYPE_LABEL: Record<AdminQuestion["type"], string> = {
  multiple_choice: "Multiple choice",
  true_false_not_given: "True / False / Not Given",
  short_answer: "Short answer (typed)",
};

export function QuestionManager({ testId, questions }: { testId: string; questions: AdminQuestion[] }) {
  const [adding, setAdding] = useState(questions.length === 0);
  const nextPosition = questions.reduce((m, q) => Math.max(m, q.position), 0) + 1;

  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Questions ({questions.length})</h2>
          <p className="text-sm text-slate-600">Students see the questions; the correct answers stay private and are used to mark the test.</p>
        </div>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)} className={btn}><Plus size={16} aria-hidden /> Add question</button>
        )}
      </div>

      <div className="space-y-4">
        {questions.map((q) => <QuestionCard key={q.id} testId={testId} q={q} />)}
        {adding && (
          <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/30 p-5">
            <h3 className="mb-4 font-bold">New question</h3>
            <QuestionForm key={nextPosition} testId={testId} defaults={{ position: nextPosition, type: "multiple_choice" }} onDone={() => setAdding(false)} />
          </div>
        )}
      </div>
    </section>
  );
}

function QuestionCard({ testId, q }: { testId: string; q: AdminQuestion }) {
  const [editing, setEditing] = useState(false);
  const correct =
    q.type === "multiple_choice"
      ? q.options?.find((o) => o.id === q.accepted_answers[0])?.label ?? q.accepted_answers.join(", ")
      : q.accepted_answers.join(" / ");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      {editing ? (
        <QuestionForm testId={testId} q={q} defaults={q} onDone={() => setEditing(false)} />
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-primary">Q{q.position} · {TYPE_LABEL[q.type]}</p>
            {q.context && <p className="mt-2 line-clamp-2 text-sm text-slate-500">{q.context}</p>}
            <p className="mt-1 font-semibold">{q.prompt}</p>
            {q.type === "multiple_choice" && (
              <ol className="mt-2 space-y-0.5 text-sm text-slate-600">
                {q.options?.map((o) => (
                  <li key={o.id} className={o.id === q.accepted_answers[0] ? "font-semibold text-emerald-700" : ""}>{o.id}) {o.label}</li>
                ))}
              </ol>
            )}
            <p className="mt-2 text-sm"><span className="text-slate-500">Correct:</span> <span className="font-semibold text-emerald-700">{correct}</span></p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setEditing(true)} className={btnGhost}>Edit</button>
            <ConfirmDelete action={deleteQuestion} hidden={{ id: q.id, test_id: testId }} what={`question ${q.position}`} />
          </div>
        </div>
      )}
    </div>
  );
}

function SaveBtn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={btn}>
      {pending && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {label}
    </button>
  );
}

function QuestionForm({ testId, q, defaults, onDone }: {
  testId: string;
  q?: AdminQuestion;
  defaults: { position: number; type: AdminQuestion["type"] };
  onDone: () => void;
}) {
  const [type, setType] = useState<AdminQuestion["type"]>(defaults.type);
  const [state, action] = useActionState<FormState, FormData>(async (prev, f) => {
    const res = await saveQuestion(prev, f);
    if (res.ok) onDone();
    return res;
  }, {});
  const err = (n: string) => state.fieldErrors?.[n];
  const errText = (n: string) => err(n) && <p className="mt-1 text-sm text-rose-700">{err(n)}</p>;
  const id = (n: string) => `q-${q?.id ?? "new"}-${n}`;

  return (
    <KeepForm action={action} noValidate className="space-y-4">
      <input type="hidden" name="test_id" value={testId} />
      {q && <input type="hidden" name="question_id" value={q.id} />}

      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <div>
          <label htmlFor={id("position")} className="mb-1.5 block text-sm font-semibold">Number</label>
          <input id={id("position")} name="position" type="number" min={1} defaultValue={defaults.position} className={inputClass} />
          {errText("position")}
        </div>
        <div>
          <label htmlFor={id("type")} className="mb-1.5 block text-sm font-semibold">Type</label>
          <select id={id("type")} name="type" value={type} onChange={(e) => setType(e.target.value as AdminQuestion["type"])} className={inputClass}>
            {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={id("context")} className="mb-1.5 block text-sm font-semibold">Passage / instructions (optional)</label>
        <textarea id={id("context")} name="context" rows={3} defaultValue={q?.context ?? ""} className={inputClass} placeholder="Shown above the question, e.g. a reading passage." />
      </div>

      <div>
        <label htmlFor={id("prompt")} className="mb-1.5 block text-sm font-semibold">Question <span className="text-primary">*</span></label>
        <textarea id={id("prompt")} name="prompt" rows={2} defaultValue={q?.prompt ?? ""} className={inputClass} />
        {errText("prompt")}
      </div>

      {type === "multiple_choice" && (
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <div>
            <label htmlFor={id("options")} className="mb-1.5 block text-sm font-semibold">Options <span className="text-primary">*</span></label>
            <textarea id={id("options")} name="options" rows={4} defaultValue={q?.options?.map((o) => o.label).join("\n") ?? ""} className={inputClass} />
            <p className="mt-1 text-xs text-slate-500">One option per line. They become a), b), c)… in this order.</p>
            {errText("options")}
          </div>
          <div>
            <label htmlFor={id("correct_option")} className="mb-1.5 block text-sm font-semibold">Correct option <span className="text-primary">*</span></label>
            <select id={id("correct_option")} name="correct_option" defaultValue={q?.type === "multiple_choice" ? q.accepted_answers[0] : ""} className={inputClass}>
              <option value="">Choose…</option>
              {"abcdefghij".split("").map((l) => <option key={l} value={l}>{l})</option>)}
            </select>
            {errText("correct_option")}
          </div>
        </div>
      )}

      {type === "true_false_not_given" && (
        <div className="sm:max-w-xs">
          <label htmlFor={id("correct_tfng")} className="mb-1.5 block text-sm font-semibold">Correct answer <span className="text-primary">*</span></label>
          <select id={id("correct_tfng")} name="correct_tfng" defaultValue={q?.type === "true_false_not_given" ? q.accepted_answers[0]?.toLowerCase() : ""} className={inputClass}>
            <option value="">Choose…</option>
            <option value="true">True</option>
            <option value="false">False</option>
            <option value="not given">Not Given</option>
          </select>
          {errText("correct_tfng")}
        </div>
      )}

      {type === "short_answer" && (
        <div>
          <label htmlFor={id("accepted_answers")} className="mb-1.5 block text-sm font-semibold">Accepted answers <span className="text-primary">*</span></label>
          <textarea id={id("accepted_answers")} name="accepted_answers" rows={3} defaultValue={q?.type === "short_answer" ? q.accepted_answers.join("\n") : ""} className={inputClass} />
          <p className="mt-1 text-xs text-slate-500">One per line. Capital letters and extra spaces are ignored when marking.</p>
          {errText("accepted_answers")}
        </div>
      )}

      <div>
        <label htmlFor={id("explanation")} className="mb-1.5 block text-sm font-semibold">Explanation (optional)</label>
        <input id={id("explanation")} name="explanation" defaultValue={q?.explanation ?? ""} className={inputClass} />
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="flex items-center gap-3">
        <SaveBtn label={q ? "Save question" : "Add question"} />
        <button type="button" onClick={onDone} className="text-sm font-semibold text-slate-600 hover:text-slate-900">Cancel</button>
      </div>
    </KeepForm>
  );
}
