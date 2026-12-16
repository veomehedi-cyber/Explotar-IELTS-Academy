"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";

export async function setStudentApproval(form: FormData) {
  const { supabase } = await requireAdmin("/admin/students");
  const id = String(form.get("id") ?? "");
  const approved = form.get("approved") === "1";
  const { error } = await supabase.rpc("admin_set_student_approval", { p_user_id: id, p_approved: approved });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/students");
  const back = String(form.get("back") ?? "");
  const base = back.startsWith("/admin/students") ? back.replace(/([?&])done=[^&]*&?/, "$1").replace(/[?&]$/, "") : "/admin/students";
  redirect(`${base}${base.includes("?") ? "&" : "?"}done=${approved ? "approved" : "removed"}`);
}
