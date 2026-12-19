"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";

export async function markAllNotificationsRead() {
  const { supabase, user } = await requireUser("/mock-test");
  await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("profile_id", user.id).is("read_at", null);
  revalidatePath("/mock-test", "layout");
}

/** Saves the portal screen size (80–130 %). */
export async function saveUiScale(scale: number) {
  const { supabase, user } = await requireUser("/mock-test");
  const v = Math.min(130, Math.max(80, Math.round(Number(scale) / 10) * 10));
  if (!Number.isFinite(v)) return;
  await supabase.from("profiles").update({ ui_scale: v }).eq("id", user.id);
}
