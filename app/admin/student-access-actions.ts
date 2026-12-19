"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";

export type AccessState = { error?: string };

const ROLES = ["student", "teacher"];
const STATUSES = ["active", "suspended", "expired"];
const UUID = /^[0-9a-f-]{36}$/i;

/** Saves a student's portal access: role, status, plan, end date, branch, exam type and username. */
export async function saveStudentAccess(_: AccessState, form: FormData): Promise<AccessState> {
  const { supabase, user } = await requireAdmin("/admin/students");
  const id = String(form.get("id") ?? "");
  if (!UUID.test(id)) return { error: "Unknown student." };

  const role = String(form.get("role") ?? "student");
  const status = String(form.get("status") ?? "active");
  if (!ROLES.includes(role)) return { error: "Choose a role." };
  if (!STATUSES.includes(status)) return { error: "Choose a status." };
  if (id === user.id) return { error: "You cannot change your own admin account here." };

  const planId = String(form.get("plan_id") ?? "");
  const branchId = String(form.get("branch_id") ?? "");
  const examType = form.get("exam_type") === "general" ? "general" : "academic";
  const username = String(form.get("username") ?? "").trim().toLowerCase();
  if (username && !/^[a-z0-9_.]{3,30}$/.test(username)) return { error: "Username: 3–30 letters, numbers, dot or underscore." };

  // Access end date: typed date wins; otherwise "Start plan today" uses the plan's length.
  let expires: string | null = null;
  const typed = String(form.get("access_until") ?? "");
  if (typed) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(typed)) return { error: "Pick a valid end date." };
    expires = new Date(`${typed}T23:59:59+06:00`).toISOString();
  }
  if (form.get("start_plan") === "on") {
    if (!UUID.test(planId)) return { error: "Choose a plan to start." };
    const { data: plan } = await supabase.from("plans").select("duration_days").eq("id", planId).maybeSingle();
    if (!plan) return { error: "Plan not found." };
    expires = new Date(Date.now() + plan.duration_days * 864e5).toISOString();
  }

  const { error } = await supabase.from("profiles").update({
    role,
    status,
    plan_id: UUID.test(planId) ? planId : null,
    branch_id: UUID.test(branchId) ? branchId : null,
    exam_type: examType,
    username: username || null,
    access_expires_at: expires,
  }).eq("id", id).neq("role", "admin");
  if (error) return { error: error.code === "23505" ? "That username is already taken." : "Could not save. Please try again." };

  revalidatePath("/admin/students");
  redirect(`/admin/students/${id}?saved=1`);
}
