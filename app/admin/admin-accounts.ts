"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";

export type AdminFormState = { ok?: string; error?: string };

export async function addAdmin(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const { supabase } = await requireAdmin("/admin/admins");
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const fullName = String(form.get("full_name") || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address." };

  const { error } = await supabase.rpc("admin_create_admin", { p_email: email, p_password: password || null, p_full_name: fullName || null });
  if (error) return { error: error.message };
  revalidatePath("/admin/admins");
  return { ok: `${email} is now an admin and can sign in at /admin.` };
}

/** Another admin lost their phone: switch their two-step login off so they can set it up again. */
export async function resetTwoStep(form: FormData) {
  const { supabase } = await requireAdmin("/admin/admins");
  const { error } = await supabase.rpc("admin_reset_two_step", { p_user_id: String(form.get("id") || "") });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/admins");
}

export async function removeAdmin(form: FormData) {
  const { supabase } = await requireAdmin("/admin/admins");
  const id = String(form.get("id") || "");
  const { error } = await supabase.rpc("admin_revoke_admin", { p_user_id: id });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/admins");
}
