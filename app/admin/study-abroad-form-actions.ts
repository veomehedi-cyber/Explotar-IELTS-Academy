"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { FORM_SETTINGS_KEY } from "@/lib/content/study-abroad-form";
import { sanitizeProfileForm } from "@/lib/validation/study-abroad";

export type FormBuilderState = { error?: string };

export async function saveStudyAbroadForm(_: FormBuilderState, form: FormData): Promise<FormBuilderState> {
  const { supabase } = await requireAdmin("/admin/study-abroad-form");

  if (form.get("_reset") === "1") {
    const { error } = await supabase.from("site_settings").delete().eq("key", FORM_SETTINGS_KEY);
    if (error) return { error: "Could not reset. Please try again." };
  } else {
    let raw: unknown;
    try { raw = JSON.parse(String(form.get("groups") ?? "")); } catch { return { error: "The form could not be read. Please reload and try again." }; }
    const { groups, error } = sanitizeProfileForm(raw);
    if (!groups) return { error };
    const { error: dbError } = await supabase.from("site_settings")
      .upsert({ key: FORM_SETTINGS_KEY, value: { groups }, updated_at: new Date().toISOString() });
    if (dbError) return { error: "Could not save. Please try again." };
  }

  revalidatePath("/study-abroad");
  redirect(`/admin/study-abroad-form?saved=1`);
}
