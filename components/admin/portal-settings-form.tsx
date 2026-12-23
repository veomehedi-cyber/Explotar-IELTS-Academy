"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { savePortalSettings, type QState } from "@/app/admin/mock-portal-actions";
import { sectionTitle, TOGGLE_SECTIONS } from "@/lib/portal/settings";
import { btn, btnGhost, field, Notice } from "./ui";

type Initial = { welcome: string; notice: string; sections: Record<string, boolean>; listening: string; readingAcademic: string; readingGeneral: string };

function Buttons() {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-3">
      <button className={`${btn} px-7`} disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save settings</button>
      <button name="_reset" value="1" className={btnGhost} disabled={pending} onClick={(e) => { if (!confirm("Reset all portal settings to default?")) e.preventDefault(); }}>Reset to default</button>
    </div>
  );
}

export function PortalSettingsForm({ initial }: { initial: Initial }) {
  const [state, action] = useActionState<QState, FormData>(savePortalSettings, {});
  const [v, setV] = useState(initial);
  const label = "block text-sm font-semibold text-slate-700";
  return (
    <KeepForm action={action} className="mt-5 space-y-6">
      <input type="hidden" name="settings" value={JSON.stringify(v)} />
      {state.error && <Notice tone="error">{state.error}</Notice>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Sections students can open</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {TOGGLE_SECTIONS.map((s) => (
            <label key={s} className="flex min-h-tap cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-3 hover:bg-slate-50">
              <input type="checkbox" className="h-5 w-5 accent-indigo-700" checked={v.sections[s] !== false}
                onChange={(e) => setV({ ...v, sections: { ...v.sections, [s]: e.target.checked } })} />
              <span className="font-medium">{sectionTitle(s)}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <label className={label}>Welcome line on the portal dashboard
          <input className={`${field} mt-1`} maxLength={300} value={v.welcome} onChange={(e) => setV({ ...v, welcome: e.target.value })} />
        </label>
        <label className={label}>Notice for all students (optional, shown as a banner)
          <textarea className={`${field} mt-1`} rows={2} maxLength={500} value={v.notice} onChange={(e) => setV({ ...v, notice: e.target.value })} placeholder="e.g. Mock Test 5 opens on Friday at 7 PM." />
        </label>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold">Band score tables</h2>
        <p className="text-sm text-slate-600">One line per band: <code className="rounded bg-slate-100 px-1">lowest correct answers (out of 40) = band</code>, e.g. <code className="rounded bg-slate-100 px-1">30 = 7</code>.</p>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {([["listening", "Listening"], ["readingAcademic", "Academic Reading"], ["readingGeneral", "General Training Reading"]] as const).map(([k, l]) => (
            <label key={k} className={label}>{l}
              <textarea className={`${field} mt-1 font-mono`} rows={15} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
            </label>
          ))}
        </div>
      </section>
      <Buttons />
    </KeepForm>
  );
}
