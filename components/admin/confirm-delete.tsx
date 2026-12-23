"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/admin/actions";

type Action = (prev: FormState, f: FormData) => Promise<FormState>;

function Btn({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="min-h-tap rounded-full border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}

/** Delete button that asks for confirmation and shows the error inline if the delete is refused. */
export function ConfirmDelete({ action, hidden, what, label = "Delete" }: { action: Action; hidden: Record<string, string>; what: string; label?: string }) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(`Delete ${what}? This cannot be undone.`)) e.preventDefault();
      }}
      className="inline-flex flex-col items-end gap-1"
    >
      {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <Btn label={label} />
      {state.error && <span role="alert" className="max-w-xs text-right text-xs text-rose-700">{state.error}</span>}
    </form>
  );
}
