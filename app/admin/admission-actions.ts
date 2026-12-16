"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import type { FormState } from "@/app/admin/actions";
import { ADMISSION_DEFAULTS, ADMISSION_SETTINGS_KEY, PAYMENT_METHODS, type AdmissionSettings, type PaymentAccount } from "@/lib/content/admission";

export type ActionState = { error?: string };

const str = (f: FormData, k: string, max = 400) => String(f.get(k) ?? "").trim().slice(0, max);

export async function saveAdmissionSettings(_: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await requireAdmin("/admin/admission-settings");
  const methods = {} as AdmissionSettings["methods"];
  for (const m of PAYMENT_METHODS) {
    const number = str(form, `${m.id}_number`, 20).replace(/[\s-]/g, "");
    const enabled = form.get(`${m.id}_enabled`) === "on";
    if (enabled && number && !/^01[3-9]\d{8}\d?$/.test(number)) return { error: `${m.name}: enter a valid 11-digit number (01XXXXXXXXX).` };
    const type = str(form, `${m.id}_type`, 20);
    methods[m.id] = {
      enabled,
      number,
      accountType: (["personal", "agent", "merchant"].includes(type) ? type : "personal") as PaymentAccount["accountType"],
      note: str(form, `${m.id}_note`, 300),
    };
  }
  const value: AdmissionSettings = {
    open: form.get("open") === "on",
    closedMessage: str(form, "closedMessage") || ADMISSION_DEFAULTS.closedMessage,
    payNowText: str(form, "payNowText") || ADMISSION_DEFAULTS.payNowText,
    successMessage: str(form, "successMessage") || ADMISSION_DEFAULTS.successMessage,
    methods,
  };
  const { error } = await supabase.from("site_settings").upsert({ key: ADMISSION_SETTINGS_KEY, value, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save. Please try again." };
  revalidatePath("/admission");
  revalidatePath("/admission/apply");
  redirect("/admin/admission-settings?saved=1");
}

const STATUSES = ["pending", "verified", "enrolled", "rejected"];

export async function updateAdmission(form: FormData) {
  const { supabase } = await requireAdmin("/admin/admissions");
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const note = String(form.get("admin_note") ?? "").trim().slice(0, 2000) || null;
  if (!STATUSES.includes(status)) throw new Error("Invalid status");
  const { error } = await supabase.from("admissions").update({ status, admin_note: note }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/admissions");
  redirect(`/admin/admissions/${id}?saved=1`);
}

/** Marks the application enrolled and, when the student has an account and chose a batch, creates their enrollment. */
export async function enrollFromAdmission(form: FormData) {
  const { supabase } = await requireAdmin("/admin/admissions");
  const id = String(form.get("id") ?? "");
  const { data: a, error } = await supabase.from("admissions").select("id, user_id, batch_id, amount_paid, fee_due, application_no").eq("id", id).single();
  if (error || !a) throw new Error("Application not found");
  let msg = "enrolled";
  if (a.user_id && a.batch_id) {
    const { data: existing } = await supabase.from("enrollments").select("id").eq("user_id", a.user_id).eq("batch_id", a.batch_id).maybeSingle();
    if (!existing) {
      const paid = a.amount_paid ?? 0;
      const { error: e2 } = await supabase.from("enrollments").insert({
        user_id: a.user_id,
        batch_id: a.batch_id,
        status: "active",
        payment_status: a.fee_due && paid >= a.fee_due ? "paid" : paid > 0 ? "partial" : "unpaid",
        amount_paid_bdt: paid || null,
        notes: `From online admission ${a.application_no}`,
      });
      if (e2) throw new Error(e2.message);
    }
  } else {
    msg = "enrolled-no-account";
  }
  await supabase.from("admissions").update({ status: "enrolled" }).eq("id", id);
  // Enrolled students get the practice library.
  if (a.user_id) await supabase.rpc("admin_set_student_approval", { p_user_id: a.user_id, p_approved: true });
  revalidatePath("/admin/admissions");
  redirect(`/admin/admissions/${id}?saved=${msg}`);
}

export async function deleteAdmission(_prev: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireAdmin("/admin/admissions");
  const id = String(form.get("id") ?? "");
  const { data } = await supabase.from("admissions").select("screenshot_path").eq("id", id).single();
  if (data?.screenshot_path) await supabase.storage.from("payment-proofs").remove([data.screenshot_path]);
  await supabase.from("admissions").delete().eq("id", id);
  revalidatePath("/admin/admissions");
  redirect("/admin/admissions?deleted=1");
}
