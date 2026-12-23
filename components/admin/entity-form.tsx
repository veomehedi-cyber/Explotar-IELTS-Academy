"use client";

import { KeepForm } from "@/components/ui/keep-form";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { saveEntity, type FormState } from "@/app/admin/actions";
import type { Field } from "@/lib/admin/fields";
import { MediaUpload } from "./media-upload";
import dynamic from "next/dynamic";

// The editor is large; only blog forms need it, so it is downloaded on demand.
const RichTextEditor = dynamic(() => import("./rich-text-editor").then((m) => m.RichTextEditor), {
  ssr: false,
  loading: () => <div className="skeleton h-[380px] w-full" aria-label="Loading editor" />,
});
import { btn, field as inputClass, Notice } from "./ui";

export type RelationOptions = Record<string, [string, string][]>;

function Save({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${btn} px-7 py-2.5`}>
      {pending && <Loader2 size={16} className="animate-spin" aria-hidden />}
      {isNew ? "Create" : "Save changes"}
    </button>
  );
}

/** Draft / Publish pair used by practice sets and portal mock tests. */
function PublishButtons({ live }: { live: boolean }) {
  const { pending, data } = useFormStatus();
  const which = data?.get("_publish");
  return (
    <>
      {/* Publish comes first so pressing Enter publishes. */}
      <button type="submit" name="_publish" value="published" disabled={pending}
        className="order-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-600 px-7 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60">
        {pending && which === "published" && <Loader2 size={16} className="animate-spin" aria-hidden />}
        {live ? "Save & keep live" : "Publish"}
      </button>
      <button type="submit" name="_publish" value="draft" disabled={pending}
        className="order-1 inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-300 bg-white px-6 font-semibold text-slate-700 transition hover:border-slate-400 disabled:opacity-60">
        {pending && which === "draft" && <Loader2 size={16} className="animate-spin" aria-hidden />}
        {live ? "Move to draft" : "Save as draft"}
      </button>
    </>
  );
}

export function EntityForm({ entity, id, fields, values, relations, cancelHref, publish }: {
  entity: string;
  id: string | null;
  fields: Field[];
  values: Record<string, string>;
  relations: RelationOptions;
  cancelHref: string;
  /** Practice sets / portal mock tests: current status and fields still needed before publishing. */
  publish?: { status: string; missing: Record<string, string> };
}) {
  const [state, action] = useActionState<FormState, FormData>(saveEntity, {});
  const err = (n: string) => state.fieldErrors?.[n] ?? publish?.missing[n];

  return (
    <KeepForm action={action} noValidate className="space-y-6">
      <input type="hidden" name="_entity" value={entity} />
      {id && <input type="hidden" name="_id" value={id} />}

      <div className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
        {fields.map((f) => (
          <div key={f.name} id={`field-${f.name}`} className={`scroll-mt-28 ${f.wide || f.kind === "richtext" ? "sm:col-span-2" : ""} ${err(f.name) ? "-m-2 rounded-xl bg-rose-50 p-2 ring-2 ring-rose-300" : ""}`}>
            {f.kind === "bool" ? (
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold">
                <input type="checkbox" name={f.name} defaultChecked={values[f.name] === "on"} className="h-4 w-4 accent-[#DC143C]" />
                {f.label}
              </label>
            ) : (
              <>
                <label htmlFor={`f-${f.name}`} className="mb-1.5 block text-sm font-semibold">
                  {f.label} {f.required && <span className="text-primary" aria-hidden>*</span>}
                </label>
                <Input f={f} value={values[f.name] ?? ""} options={f.relation ? relations[f.relation] ?? [] : undefined} invalid={!!err(f.name)} entity={entity} />
              </>
            )}
            {err(f.name) ? (
              <p id={`f-${f.name}-err`} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-rose-700"><span aria-hidden>●</span>{err(f.name)}</p>
            ) : (
              f.help && <p className="mt-1.5 text-xs text-slate-500">{f.help}</p>
            )}
          </div>
        ))}
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="flex flex-wrap items-center gap-3">
        {publish ? <PublishButtons live={publish.status === "published"} /> : <Save isNew={!id} />}
        <Link href={cancelHref} className="order-3 inline-flex min-h-tap items-center px-2 text-sm font-semibold text-slate-600 hover:text-slate-900">Cancel</Link>
      </div>
    </KeepForm>
  );
}

function Input({ f, value, options, invalid, entity }: { f: Field; value: string; options?: [string, string][]; invalid: boolean; entity: string }) {
  const common = {
    id: `f-${f.name}`,
    name: f.name,
    defaultValue: value,
    required: f.required,
    placeholder: f.placeholder,
    "aria-invalid": invalid || undefined,
    "aria-describedby": invalid ? `f-${f.name}-err` : undefined,
    className: `${inputClass} ${invalid ? "border-rose-400" : ""}`,
  };

  switch (f.kind) {
    case "textarea":
    case "lines":
    case "paragraphs":
    case "syllabus":
    case "people":
    case "faqs":
    case "options":
      return <textarea {...common} rows={f.rows ?? 4} />;
    case "select":
      return (
        <select {...common}>
          {!f.required && <option value="">—</option>}
          {f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      );
    case "relation":
      return (
        <select {...common}>
          <option value="">{f.required ? "Choose…" : "— None —"}</option>
          {options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      );
    case "int":
    case "decimal":
      return <input {...common} type="number" inputMode={f.kind === "int" ? "numeric" : "decimal"} min={f.min} max={f.max} step={f.step ?? (f.kind === "int" ? 1 : "any")} />;
    case "date":
      return <input {...common} type="date" />;
    case "datetime":
      return <input {...common} type="datetime-local" />;
    case "url":
      return <input {...common} type="url" inputMode="url" />;
    case "image":
    case "pdf":
    case "media":
      return <MediaUpload name={f.name} kind={f.kind} defaultValue={value} folder={entity} invalid={invalid} />;
    case "richtext":
      return <RichTextEditor name={f.name} defaultValue={value} invalid={invalid} />;
    default:
      return <input {...common} type="text" />;
  }
}
