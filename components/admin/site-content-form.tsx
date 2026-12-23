"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { saveSiteContent, type SiteContentState } from "@/app/admin/site-content-actions";
import type { SField } from "@/lib/content/site-content";
import { btn, btnGhost, field, Notice } from "./ui";

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={pending} className={`${btn} px-7`}>
        {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save changes
      </button>
      <button type="submit" name="_reset" value="1" disabled={pending} className={btnGhost}
        onClick={(e) => { if (!confirm("Reset this section to the original text?")) e.preventDefault(); }}>
        Reset to default
      </button>
    </div>
  );
}

/** One settings section (contact, about, philosophy, study abroad). `values` are already encoded as form text. */
export function SiteContentForm({ settingsKey, fields, values }: { settingsKey: string; fields: SField[]; values: Record<string, string> }) {
  const [state, action] = useActionState<SiteContentState, FormData>(saveSiteContent, {});
  return (
    <KeepForm action={action} className="space-y-4">
      <input type="hidden" name="_key" value={settingsKey} />
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
        {fields.map((f) => {
          const wide = f.kind !== "text";
          return (
            <label key={f.name} className={`block text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>
              {f.label}
              {f.kind === "text" ? (
                <input name={f.name} defaultValue={values[f.name] ?? ""} maxLength={f.max} className={`${field} mt-1.5 font-normal`} />
              ) : (
                <textarea name={f.name} defaultValue={values[f.name] ?? ""} rows={f.rows ?? 3} className={`${field} mt-1.5 font-normal`} />
              )}
              {f.help && <span className="mt-1 block text-xs font-normal text-slate-500">{f.help}</span>}
            </label>
          );
        })}
      </div>
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Buttons />
    </KeepForm>
  );
}
