"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { decodeSetting, SETTINGS, SETTINGS_KEYS, type SettingsKey } from "@/lib/content/site-content";

export type SiteContentState = { error?: string };

export async function saveSiteContent(_: SiteContentState, form: FormData): Promise<SiteContentState> {
  const { supabase } = await requireAdmin("/admin/site-content");
  const key = String(form.get("_key") ?? "") as SettingsKey;
  if (!SETTINGS_KEYS.includes(key)) return { error: "Unknown section." };
  const def = SETTINGS[key];

  if (form.get("_reset") === "1") {
    const { error } = await supabase.from("site_settings").delete().eq("key", key);
    if (error) return { error: "Could not reset. Please try again." };
  } else {
    const value: Record<string, unknown> = {};
    for (const f of def.fields) value[f.name] = decodeSetting(f, String(form.get(f.name) ?? ""));

    if (key === "site_contact") {
      const wa = String(value.whatsapp ?? "").replace(/\D/g, "");
      if (wa && !/^\d{10,15}$/.test(wa)) return { error: "WhatsApp number: use digits with country code, e.g. 8801782064876." };
      value.whatsapp = wa;
      if (value.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(value.email))) return { error: "Enter a valid email address." };
      if (value.mapUrl && !/^https:\/\/\S+$/.test(String(value.mapUrl))) return { error: "The Google Maps link must start with https://" };
      const bad = (value.socials as { title: string; text: string }[]).find((s) => !/^https:\/\/\S+$/.test(s.text));
      if (bad) return { error: `Social link for “${bad.title}” must be a full link starting with https://` };
    }

    const { error } = await supabase.from("site_settings").upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) return { error: "Could not save. Please try again." };
  }

  // Contact details appear on every page; the other sections only on their own page.
  revalidatePath("/", "layout");
  redirect(`/admin/site-content?saved=${key}#${key}`);
}
