import { load } from "./db";
import { PROFILE_GROUPS, sanitizeProfileForm, type ProfileGroup } from "@/lib/validation/study-abroad";

export const FORM_SETTINGS_KEY = "study_abroad_form";

/** The study abroad profile form as the admin saved it, or the built-in default. */
export async function getProfileForm(): Promise<ProfileGroup[]> {
  const row = await load<{ value: { groups?: unknown } } | null>(
    "settings:study_abroad_form",
    (db) => db.from("site_settings").select("value").eq("key", FORM_SETTINGS_KEY).maybeSingle(),
    null
  );
  if (!row?.value?.groups) return PROFILE_GROUPS;
  return sanitizeProfileForm(row.value.groups).groups ?? PROFILE_GROUPS;
}
