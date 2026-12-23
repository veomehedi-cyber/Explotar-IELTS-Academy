"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useRef } from "react";
import { LEAD_STATUSES } from "@/lib/admin/leads";
import { StatusBadge } from "./ui";

/** Changing the dropdown saves immediately. */
export function LeadStatusSelect({ id, status, action }: { id: string; status: string; action: (f: FormData) => Promise<void> }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <KeepForm ref={form} action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <StatusBadge status={status} />
      <select
        name="status"
        defaultValue={status}
        onChange={() => form.current?.requestSubmit()}
        aria-label="Change status"
        className="min-h-tap rounded-lg border border-slate-300 bg-white px-2 text-sm capitalize"
      >
        {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <noscript><button className="rounded-full border px-3 py-1 text-xs font-semibold">Save</button></noscript>
    </KeepForm>
  );
}
