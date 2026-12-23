"use client";

import { KeepForm } from "@/components/ui/keep-form";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { saveStudentAccess, type AccessState } from "@/app/admin/student-access-actions";
import { btn, field, Notice } from "./ui";

type Opt = [string, string];
export type AccessValues = {
  id: string; role: string; status: string; plan_id: string; branch_id: string;
  exam_type: string; username: string; access_until: string;
};

function Save() {
  const { pending } = useFormStatus();
  return <button className={`${btn} px-7`} disabled={pending}>{pending && <Loader2 size={16} className="animate-spin" aria-hidden />} Save access</button>;
}

const label = "block text-sm font-semibold text-slate-700";

export function StudentAccessForm({ values, plans, branches }: { values: AccessValues; plans: Opt[]; branches: Opt[] }) {
  const [state, action] = useActionState<AccessState, FormData>(saveStudentAccess, {});
  return (
    <KeepForm action={action} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <input type="hidden" name="id" value={values.id} />
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Role
          <select name="role" defaultValue={values.role} className={`${field} mt-1`}>
            <option value="student">Student</option>
            <option value="teacher">Teacher (trainer)</option>
          </select>
          <span className="mt-1 block text-xs font-normal text-slate-500">Teachers get the teacher panel at /teacher.</span>
        </label>
        <label className={label}>Status
          <select name="status" defaultValue={values.status} className={`${field} mt-1`}>
            <option value="active">Active</option>
            <option value="suspended">Suspended (blocked)</option>
            <option value="expired">Expired</option>
          </select>
        </label>
        <label className={label}>Plan
          <select name="plan_id" defaultValue={values.plan_id} className={`${field} mt-1`}>
            <option value="">No plan</option>
            {plans.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className={label}>Access until
          <input type="date" name="access_until" defaultValue={values.access_until} className={`${field} mt-1`} />
          <span className="mt-1 block text-xs font-normal text-slate-500">Empty = no end date.</span>
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
          <input type="checkbox" name="start_plan" className="h-4 w-4 accent-primary" />
          Start the chosen plan today (sets “Access until” from the plan length)
        </label>
        <label className={label}>Branch
          <select name="branch_id" defaultValue={values.branch_id} className={`${field} mt-1`}>
            <option value="">No branch</option>
            {branches.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label className={label}>Target exam
          <select name="exam_type" defaultValue={values.exam_type} className={`${field} mt-1`}>
            <option value="academic">IELTS Academic</option>
            <option value="general">IELTS General Training</option>
          </select>
        </label>
        <label className={label}>Username
          <input name="username" defaultValue={values.username} maxLength={30} className={`${field} mt-1`} placeholder="e.g. rahim.uddin" />
        </label>
      </div>
      <Save />
    </KeepForm>
  );
}
