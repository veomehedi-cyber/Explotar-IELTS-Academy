"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { saveHomeBatchSection, type SettingsState } from "@/app/admin/site-settings";
import type { HomeBatchSection } from "@/lib/content/settings";
import { btn, btnGhost, field, Notice } from "./ui";

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="submit" disabled={pending} className={`${btn} px-7`}>
        {pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save changes
      </button>
      <button type="submit" name="_reset" value="1" disabled={pending} className={btnGhost}
        onClick={(e) => { if (!confirm("Reset all texts to the original wording?")) e.preventDefault(); }}>
        Reset to default text
      </button>
    </div>
  );
}

export function HomeBatchForm({ value }: { value: HomeBatchSection }) {
  const [state, action] = useActionState<SettingsState, FormData>(saveHomeBatchSection, {});
  const input = (name: keyof HomeBatchSection, label: string, help?: string, wide?: boolean) => (
    <label className={`block text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>
      {label}
      <input name={name} defaultValue={String(value[name] ?? "")} className={`${field} mt-1.5 font-normal`} />
      {help && <span className="mt-1 block text-xs font-normal text-slate-500">{help}</span>}
    </label>
  );

  return (
    <KeepForm action={action} className="space-y-5">
      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold">
        <input type="checkbox" name="enabled" defaultChecked={value.enabled} className="h-4 w-4 accent-[#DC143C]" />
        Show this section on the home page
      </label>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
        {input("title", "Heading (big text)", "e.g. নতুন ব্যাচে ভর্তি চলছে!", true)}
        {input("subtitle", "Line under the heading", "Leave empty to hide.", true)}
        {input("eyebrow", "Small text at the top left", "e.g. UPCOMING BATCH SCHEDULE")}
        {input("badge", "Green badge at the top right", "e.g. ADMISSION OPEN. Leave empty to hide.")}
        {input("statusLabel", "Label on each batch", "e.g. Enrolling. Leave empty to hide.")}
        {input("buttonText", "Button text", "Leave empty to hide the button.")}
        {input("buttonLink", "Button link", "A page on this site like /admission, or a full https:// link.")}
        {input("footnote", "Small line under the button", "Leave empty to hide.", true)}
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Buttons />
    </KeepForm>
  );
}
