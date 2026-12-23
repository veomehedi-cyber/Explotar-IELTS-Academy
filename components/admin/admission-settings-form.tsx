"use client";

import { KeepForm } from "@/components/ui/keep-form";
import Image from "next/image";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { saveAdmissionSettings, type ActionState } from "@/app/admin/admission-actions";
import { PAYMENT_METHODS, type AdmissionSettings } from "@/lib/content/admission";
import { btn, field, Notice } from "./ui";

function Save() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`${btn} px-7`}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save settings</button>;
}

export function AdmissionSettingsForm({ value }: { value: AdmissionSettings }) {
  const [state, action] = useActionState<ActionState, FormData>(saveAdmissionSettings, {});
  return (
    <KeepForm action={action} className="space-y-6">
      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold">
        <input type="checkbox" name="open" defaultChecked={value.open} className="h-4 w-4 accent-[#DC143C]" />
        Online admission is open
      </label>

      <div className="grid gap-4 lg:grid-cols-3">
        {PAYMENT_METHODS.map((m) => {
          const a = value.methods[m.id];
          return (
            <fieldset key={m.id} className="rounded-2xl border border-slate-200 bg-white p-5">
              <legend className="sr-only">{m.name}</legend>
              <div className="flex items-center justify-between gap-3">
                <Image src={m.logo} alt={m.name} width={110} height={50} className="h-10 w-auto" />
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" name={`${m.id}_enabled`} defaultChecked={a.enabled} className="h-4 w-4 accent-[#DC143C]" /> Show
                </label>
              </div>
              <label className="mt-4 block text-sm font-semibold">Account number
                <input name={`${m.id}_number`} defaultValue={a.number} inputMode="tel" placeholder="01XXXXXXXXX" className={`${field} mt-1.5 font-normal`} />
              </label>
              <label className="mt-3 block text-sm font-semibold">Account type
                <select name={`${m.id}_type`} defaultValue={a.accountType} className={`${field} mt-1.5 font-normal`}>
                  <option value="personal">Personal (students use Send Money)</option>
                  <option value="agent">Agent (students use Cash Out)</option>
                  <option value="merchant">Merchant (students use Payment)</option>
                </select>
              </label>
              <label className="mt-3 block text-sm font-semibold">Instruction for students
                <textarea name={`${m.id}_note`} defaultValue={a.note} rows={2} placeholder="যেমন: এই নাম্বারে শুধু Send Money করবেন।" className={`${field} mt-1.5 font-normal`} />
              </label>
              <p className="mt-2 text-xs text-slate-500">A method only appears in the form when it is shown and has a number.</p>
            </fieldset>
          );
        })}
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold sm:col-span-2">Text above the payment options
          <input name="payNowText" defaultValue={value.payNowText} className={`${field} mt-1.5 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">Message after a student applies
          <textarea name="successMessage" defaultValue={value.successMessage} rows={3} className={`${field} mt-1.5 font-normal`} />
        </label>
        <label className="block text-sm font-semibold">Message when admission is closed
          <textarea name="closedMessage" defaultValue={value.closedMessage} rows={3} className={`${field} mt-1.5 font-normal`} />
        </label>
      </div>

      {state.error && <Notice tone="error">{state.error}</Notice>}
      <Save />
    </KeepForm>
  );
}
