"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { HOME_BATCH_DEFAULTS, HOME_BATCH_KEY, type HomeBatchSection } from "@/lib/content/settings";

export type SettingsState = { ok?: boolean; error?: string };

const text = (form: FormData, name: keyof HomeBatchSection, max = 160) => String(form.get(name) ?? "").trim().slice(0, max);

export async function saveHomeBatchSection(_: SettingsState, form: FormData): Promise<SettingsState> {
  const { supabase } = await requireAdmin("/admin/home-batches");

  if (form.get("_reset") === "1") {
    const { error } = await supabase.from("site_settings").delete().eq("key", HOME_BATCH_KEY);
    if (error) return { error: "Could not reset. Please try again." };
    revalidatePath("/");
    redirect("/admin/home-batches?saved=reset");
  }

  const buttonLink = text(form, "buttonLink", 200) || "/admission";
  if (!/^(\/[^\s]*|https:\/\/\S+)$/.test(buttonLink)) return { error: "Button link must start with / (a page on this site) or https://" };

  const value: HomeBatchSection = {
    enabled: form.get("enabled") === "on",
    eyebrow: text(form, "eyebrow"),
    badge: text(form, "badge", 40),
    title: text(form, "title") || HOME_BATCH_DEFAULTS.title,
    subtitle: text(form, "subtitle", 240),
    statusLabel: text(form, "statusLabel", 30),
    buttonText: text(form, "buttonText", 60),
    buttonLink,
    footnote: text(form, "footnote", 240),
  };

  const { error } = await supabase.from("site_settings").upsert({ key: HOME_BATCH_KEY, value, updated_at: new Date().toISOString() });
  if (error) return { error: "Could not save. Please try again." };

  revalidatePath("/");
  redirect("/admin/home-batches?saved=1");
}
